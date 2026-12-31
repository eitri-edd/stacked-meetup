#!/usr/bin/env python3
"""Summarize the last 6 months of YouTube playlist videos using the Gemini Interactions API.

Generates:
  - summaries/<date>.md (or <date>-<track>.md when multiple videos share a date)
  - summaries/compiled-pointers.md
  - data/summaries.json (consumed by the GitHub Pages site)

Requires GEMINI_API_KEY2 in the environment.
"""

from __future__ import annotations

import concurrent.futures
import glob
import html
import json
import os
import re
import subprocess
import sys
import time
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List, Optional

from google import genai
from pydantic import BaseModel, Field

PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE"
REPO_ROOT = Path(__file__).resolve().parent.parent
SUMMARIES_DIR = REPO_ROOT / "summaries"
DATA_DIR = REPO_ROOT / "data"
DEFAULT_SCRATCH = Path(
    os.environ.get(
        "STACK_SCRATCH_DIR",
        "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9a7aa5c8-eb37-4571-90c4-86134ee68d0f/scratch",
    )
)
MODEL = "gemini-helium"


class Sharing(BaseModel):
    title: str = Field(description="Title of the talk, sharing, or panel segment.")
    timestamp: str = Field(description="Start timestamp in HH:MM:SS or MM:SS format.")
    speaker: str = Field(
        description="Speaker name(s) and organization/role as stated in the talk, or 'Panel / Speakers' if multiple."
    )
    summary: str = Field(description="Concise 2-4 sentence summary of this sharing.")
    challenge_to_solve: List[str] = Field(
        description="2-4 concrete real-world challenges, bottlenecks, or problems addressed."
    )
    solution: List[str] = Field(
        description="2-4 concrete solutions, architectures, frameworks, controls, or methodologies presented."
    )
    lessons_learnt: List[str] = Field(
        description="2-4 practical lessons learnt, trade-offs, pitfalls avoided, or key recommendations."
    )
    key_pointers: List[str] = Field(
        description="2-4 notable tools, metrics, principles, or actionable pointers worth remembering."
    )


class VideoSummary(BaseModel):
    track: str = Field(
        description="Primary meetup track: one of 'AI', 'Data', 'Engineering', 'Cybersecurity', 'Platforms'."
    )
    executive_summary: str = Field(
        description="3-5 sentence practitioner-grade executive summary of the overall meetup session."
    )
    key_themes: List[str] = Field(
        description="3-6 concise topic tags/themes covered in this meetup."
    )
    overall_takeaways: List[str] = Field(
        description="3-5 cross-cutting takeaways synthesizing the whole meetup session."
    )
    sharings: List[Sharing] = Field(
        description="Structured breakdown of every substantive talk, sharing, or panel/Q&A in the video."
    )


def format_seconds(sec: float) -> str:
    s = int(sec)
    h, rem = divmod(s, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}"


def timestamp_to_seconds(ts: str) -> int:
    parts = [int(p) for p in re.findall(r"\d+", ts)]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    return parts[0] if parts else 0


def parse_vtt(vtt_path: Path, chapters: list[dict]) -> str:
    """Convert YouTube rolling VTT captions into a clean, chapter-aligned transcript."""
    raw = vtt_path.read_text(encoding="utf-8", errors="ignore")
    lines = raw.splitlines()
    time_re = re.compile(r"^(\d{2}:\d{2}:\d{2})\.\d+\s+-->\s+")
    tag_re = re.compile(r"<[^>]+>")

    entries: list[tuple[int, str]] = []
    cur_sec = 0
    seen_recent: list[str] = []

    for line in lines:
        m = time_re.match(line.strip())
        if m:
            cur_sec = timestamp_to_seconds(m.group(1))
            continue
        if (
            not line.strip()
            or line.startswith("WEBVTT")
            or line.startswith("Kind:")
            or line.startswith("Language:")
            or line.strip().isdigit()
        ):
            continue
        cleaned = html.unescape(tag_re.sub("", line)).strip()
        cleaned = re.sub(r"\s+", " ", cleaned)
        if not cleaned:
            continue
        if cleaned in seen_recent[-6:]:
            continue
        seen_recent.append(cleaned)
        entries.append((cur_sec, cleaned))

    sorted_chapters = sorted(chapters, key=lambda c: c.get("start_time", 0))
    ch_idx = 0
    out_parts: list[str] = []
    last_marker = -120

    for sec, text in entries:
        while ch_idx < len(sorted_chapters) and sec >= int(sorted_chapters[ch_idx].get("start_time", 0)):
            ch = sorted_chapters[ch_idx]
            out_parts.append(f"\n\n### [CHAPTER {format_seconds(ch['start_time'])}] {ch['title']}\n")
            ch_idx += 1
            last_marker = sec
        if sec - last_marker >= 120:
            out_parts.append(f"\n[{format_seconds(sec)}] ")
            last_marker = sec
        out_parts.append(text + " ")

    return "".join(out_parts).strip()


def infer_track(title: str) -> str:
    m = re.search(r"\[([^\]]+)\]", title)
    if m:
        return m.group(1).strip()
    return "General"


def build_prompt(video: dict, transcript: Optional[str] = None) -> str:
    chapters = video.get("chapters") or []
    chapters_txt = (
        "\n".join(f"- {format_seconds(c['start_time'])} {c['title']}" for c in chapters)
        if chapters
        else "No chapters listed; identify each speaker talk / panel segment chronologically."
    )
    ud = video["upload_date"]
    date_str = f"{ud[:4]}-{ud[4:6]}-{ud[6:]}"

    base = f"""You are a senior technology editor summarizing GovTech Singapore's STACK Meetup videos for an engineering, data, AI, and cybersecurity knowledge base.

Video Title: {video['title']}
Upload Date: {date_str}
Duration: {video['duration_string']}
YouTube URL: {video['url']}
Chapters:
{chapters_txt}

Requirements:
1. Cover EVERY substantive talk, sharing, case study, and panel/Q&A in the video. Skip only the brief boilerplate "Introduction to STACK Community" welcome housekeeping unless it announces key event context.
2. Extract accurate speaker names, titles, and organizations as introduced in the session. Never fabricate names—if unclear, state the role/organization or "Speaker".
3. For each sharing, provide crisp, specific, technically grounded bullets for:
   - `challenge_to_solve`: The real-world engineering, data, AI, or security problem/pain point being tackled.
   - `solution`: Specific architectures, platforms, frameworks, controls, tools, or workflows presented.
   - `lessons_learnt`: Practical operational lessons, trade-offs, pitfalls avoided, and candid advice from practitioners.
   - `key_pointers`: Notable tools/frameworks named, metrics/numbers cited, design principles, or memorable takeaways.
4. Keep every bullet self-contained, clear, and actionable (no vague filler like "various challenges were discussed").
5. Preserve accurate start timestamps matching the chapter timestamps (or approximate audio timestamps if no chapter).
"""
    if transcript:
        base += f"\n\n=== FULL TIMESTAMPED TRANSCRIPT ===\n{transcript}\n"
    else:
        base += "\nAnalyze the attached full meetup audio carefully from start to finish covering every chapter listed above.\n"
    return base


def summarize_video(
    client: genai.Client,
    video: dict,
    subs_dir: Path,
) -> VideoSummary:
    vid = video["id"]
    vtt_candidates = sorted(subs_dir.glob(f"{vid}.en-orig.vtt")) or sorted(subs_dir.glob(f"{vid}.*.vtt"))
    audio_candidates = sorted(subs_dir.glob(f"{vid}.mp4")) or sorted(subs_dir.glob(f"{vid}.m4a")) or sorted(subs_dir.glob(f"{vid}.webm"))

    schema = VideoSummary.model_json_schema()

    if vtt_candidates:
        transcript = parse_vtt(vtt_candidates[0], video.get("chapters") or [])
        prompt = build_prompt(video, transcript=transcript)
        for attempt in range(3):
            try:
                interaction = client.interactions.create(
                    model=MODEL,
                    input=prompt,
                    generation_config={"thinking_level": "low"},
                    response_format={
                        "type": "text",
                        "mime_type": "application/json",
                        "schema": schema,
                    },
                    background=True,
                )
                poll_start = time.time()
                while interaction.status in ("in_progress", "queued"):
                    if time.time() - poll_start > 180:
                        raise TimeoutError(f"Interaction {interaction.id} stuck in status={interaction.status} after 180s")
                    time.sleep(4)
                    interaction = client.interactions.get(interaction.id)
                if interaction.status != "completed":
                    raise RuntimeError(f"Interaction {interaction.id} ended with status={interaction.status}: {getattr(interaction, 'errors', None)}")
                return VideoSummary.model_validate_json(interaction.output_text)
            except Exception as exc:
                if "RESOURCE_EXHAUSTED" in str(exc) or attempt == 2:
                    raise
                print(f"  [retry {attempt+1}] {vid}: {exc}", flush=True)
                time.sleep(5 * (attempt + 1))

    elif audio_candidates:
        audio_path = audio_candidates[0]
        print(f"  [{vid}] Uploading audio ({audio_path.name}, {audio_path.stat().st_size / 1e6:.1f} MB) to Gemini Files API...", flush=True)
        mime_map = {".mp4": "audio/mp4", ".m4a": "audio/mp4", ".webm": "audio/webm", ".mp3": "audio/mpeg"}
        mime_type = mime_map.get(audio_path.suffix.lower(), "audio/mp4")
        uploaded = client.files.upload(file=str(audio_path), config={"mime_type": mime_type})
        try:
            while not uploaded.state or uploaded.state.name == "PROCESSING":
                time.sleep(3)
                uploaded = client.files.get(name=uploaded.name)
            if uploaded.state.name != "ACTIVE":
                raise RuntimeError(f"File upload failed: {uploaded.state}")

            prompt = build_prompt(video, transcript=None)
            interaction = client.interactions.create(
                model=MODEL,
                input=[
                    {"type": "audio", "uri": uploaded.uri, "mime_type": uploaded.mime_type or mime_type},
                    {"type": "text", "text": prompt},
                ],
                response_format={
                    "type": "text",
                    "mime_type": "application/json",
                    "schema": schema,
                },
                background=True,
            )
            while interaction.status in ("in_progress", "queued"):
                time.sleep(5)
                interaction = client.interactions.get(interaction.id)
            if interaction.status != "completed":
                raise RuntimeError(f"Audio interaction failed: {interaction.status} {getattr(interaction, 'errors', None)}")
            return VideoSummary.model_validate_json(interaction.output_text)
        finally:
            try:
                client.files.delete(name=uploaded.name)
            except Exception:
                pass
    else:
        raise FileNotFoundError(f"Neither VTT transcript nor audio file found for {vid} in {subs_dir}")


def render_markdown(video: dict, summary: VideoSummary, filename: str) -> str:
    ud = video["upload_date"]
    date_str = f"{ud[:4]}-{ud[4:6]}-{ud[6:]}"
    clean_title = video["title"].replace("\u200b", "").strip()
    lines = [
        f"# {clean_title}",
        "",
        "| Field | Details |",
        "| :--- | :--- |",
        f"| **Date** | {date_str} |",
        f"| **Track** | {summary.track} |",
        f"| **Duration** | {video['duration_string']} |",
        f"| **Sharings Covered** | {len(summary.sharings)} |",
        f"| **Source Video** | [Watch on YouTube]({video['url']}) |",
        "",
        "## Executive Summary",
        "",
        summary.executive_summary.strip(),
        "",
        "## Key Themes",
        "",
        " · ".join(f"`{t}`" for t in summary.key_themes),
        "",
        "## Overall Takeaways",
        "",
    ]
    for item in summary.overall_takeaways:
        lines.append(f"- {item}")

    lines.extend(["", "---", "", "## Session Sharings & Key Pointers", ""])

    for idx, sh in enumerate(summary.sharings, 1):
        sec = timestamp_to_seconds(sh.timestamp)
        ts_url = f"{video['url']}&t={sec}s"
        lines.extend([
            f"### {idx}. {sh.title}",
            "",
            f"- **Speaker:** {sh.speaker}",
            f"- **Timestamp:** [{sh.timestamp}]({ts_url})",
            "",
            sh.summary.strip(),
            "",
            "#### Challenge to Solve",
            "",
        ])
        for c in sh.challenge_to_solve:
            lines.append(f"- {c}")

        lines.extend(["", "#### Solution", ""])
        for s in sh.solution:
            lines.append(f"- {s}")

        lines.extend(["", "#### Lessons Learnt", ""])
        for l in sh.lessons_learnt:
            lines.append(f"- {l}")

        lines.extend(["", "#### Key Pointers", ""])
        for p in sh.key_pointers:
            lines.append(f"- {p}")

        lines.append("")

    lines.extend([
        "---",
        "",
        f"*Summarized with Gemini (`{MODEL}`) from the [GovTech Singapore STACK Meetups playlist]({PLAYLIST_URL}).*",
        "",
    ])
    return "\n".join(lines)


def render_compiled_pointers(records: list[dict], window_label: str = "Jan 2026 – Nov 2026") -> str:
    lines = [
        f"# STACK Meetups — Compiled Key Pointers ({window_label})",
        "",
        f"A cross-session compendium of **{sum(len(r['sharings']) for r in records)} sharings** across **{len(records)} STACK Meetup sessions** ({window_label}), summarized with the Gemini API (`{MODEL}`).",
        "",
        "## Sessions Index",
        "",
        "| Date | Track | Meetup Title | Sharings | Summary File |",
        "| :--- | :--- | :--- | :---: | :--- |",
    ]
    for r in records:
        lines.append(
            f"| {r['date']} | {r['track']} | [{r['title']}]({r['url']}) | {len(r['sharings'])} | [`{r['filename']}`](./{r['filename']}) |"
        )
    lines.append("")

    for r in records:
        lines.extend([
            "---",
            "",
            f"## {r['date']} — {r['title']}",
            "",
            f"**Track:** {r['track']} | **Duration:** {r['duration']} | [Full Summary](./{r['filename']}) | [YouTube]({r['url']})",
            "",
        ])
        for idx, sh in enumerate(r["sharings"], 1):
            ts_url = f"{r['url']}&t={timestamp_to_seconds(sh['timestamp'])}s"
            lines.extend([
                f"### {idx}. {sh['title']} ([{sh['timestamp']}]({ts_url}))",
                f"*{sh['speaker']}*",
                "",
                "- **Challenge to Solve:** " + " ".join(sh["challenge_to_solve"]),
                "- **Solution:** " + " ".join(sh["solution"]),
                "- **Lessons Learnt:** " + " ".join(sh["lessons_learnt"]),
                "- **Key Pointers:** " + " ".join(sh["key_pointers"]),
                "",
            ])
    return "\n".join(lines)


def slugify_title_tail(title: str) -> str:
    tail = re.sub(r"^STACK Meetup\s*(?:\[[^\]]+\])?\s*[:–-]?\s*", "", title, flags=re.IGNORECASE)
    return re.sub(r"[^a-z0-9]+", "-", tail.lower()).strip("-")[:40]


def assign_filenames(videos: list[dict], existing_by_id: dict[str, dict]) -> dict[str, str]:
    """Assign unique <date>.md filenames, preserving existing filenames and disambiguating collisions."""
    date_counts = Counter(v["upload_date"] for v in videos)
    date_track_counts = Counter((v["upload_date"], infer_track(v["title"]).lower()) for v in videos)
    filenames: dict[str, str] = {}
    used: set[str] = set()

    for v in videos:
        vid = v["id"]
        if vid in existing_by_id and existing_by_id[vid].get("filename"):
            fname = existing_by_id[vid]["filename"]
            filenames[vid] = fname
            used.add(fname)

    for v in videos:
        vid = v["id"]
        if vid in filenames:
            continue
        ud = v["upload_date"]
        date_str = f"{ud[:4]}-{ud[4:6]}-{ud[6:]}"
        track_lower = infer_track(v["title"]).lower()
        track_slug = re.sub(r"[^a-z0-9]+", "-", track_lower).strip("-")
        if date_counts[ud] == 1:
            candidate = f"{date_str}.md"
        elif date_track_counts[(ud, track_lower)] == 1:
            candidate = f"{date_str}-{track_slug}.md"
        else:
            tail_slug = slugify_title_tail(v["title"]) or vid.lower()
            candidate = f"{date_str}-{track_slug}-{tail_slug}.md"
        if candidate in used:
            candidate = f"{date_str}-{track_slug}-{vid.lower()}.md"
        filenames[vid] = candidate
        used.add(candidate)
    return filenames


def main() -> None:
    cached_only = "--cached-only" in sys.argv
    api_keys = [k for k in (os.environ.get("GEMINI_API_KEY2"), os.environ.get("GEMINI_API_KEY")) if k]
    if not api_keys and not cached_only:
        print("Error: GEMINI_API_KEY2 or GEMINI_API_KEY is not set.", file=sys.stderr)
        sys.exit(1)

    meta_path = DEFAULT_SCRATCH / "playlist_meta.json"
    subs_dir = DEFAULT_SCRATCH / "subs"
    if not meta_path.exists():
        print(f"Error: {meta_path} not found.", file=sys.stderr)
        sys.exit(1)

    cache_dir = DEFAULT_SCRATCH / "gemini_cache"
    cache_dir.mkdir(parents=True, exist_ok=True)

    existing_json_path = DATA_DIR / "summaries.json"
    existing_by_id: dict[str, dict] = {}
    if existing_json_path.exists():
        existing_payload = json.loads(existing_json_path.read_text(encoding="utf-8"))
        for rec in existing_payload.get("videos", []):
            existing_by_id[rec["id"]] = rec

    all_meta = json.loads(meta_path.read_text(encoding="utf-8"))
    cutoff = os.environ.get("STACK_CUTOFF_DATE", "20260101")
    window_label = os.environ.get("STACK_WINDOW_LABEL", "Jan 2026 – Nov 2026")
    in_window = [v for v in all_meta if (v.get("upload_date") or "") >= cutoff]
    videos = []
    skipped = []
    for v in in_window:
        vid = v["id"]
        ud = v["upload_date"]
        has_existing = vid in existing_by_id
        has_sub = bool(sorted(subs_dir.glob(f"{vid}.en-orig.vtt")) or sorted(subs_dir.glob(f"{vid}.*.vtt")))
        has_cache = (cache_dir / f"{vid}.json").exists()
        if has_existing:
            videos.append(v)
        elif not has_sub:
            skipped.append({
                "id": vid,
                "date": f"{ud[:4]}-{ud[4:6]}-{ud[6:]}",
                "title": v["title"].replace("\u200b", "").strip(),
                "url": v["url"],
                "reason": "No English transcript/captions available on YouTube (skipped per request).",
            })
        elif cached_only and not has_cache:
            skipped.append({
                "id": vid,
                "date": f"{ud[:4]}-{ud[4:6]}-{ud[6:]}",
                "title": v["title"].replace("\u200b", "").strip(),
                "url": v["url"],
                "reason": "Pending Gemini API summarization (can be added by re-running scripts/summarize_playlist.py).",
            })
        else:
            videos.append(v)
    print(f"Processing {len(videos)} videos in window (>= {cutoff}); skipped/pending {len(skipped)}.")

    filenames = assign_filenames(videos, existing_by_id)

    SUMMARIES_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    clients = [] if cached_only else [genai.Client(api_key=k, http_options={"timeout": 180_000}) for k in api_keys]

    def process_one(v: dict) -> tuple[dict, Optional[VideoSummary]]:
        vid = v["id"]
        if vid in existing_by_id:
            print(f"  [existing] {vid} ({filenames[vid]})", flush=True)
            return v, None
        cache_file = cache_dir / f"{vid}.json"
        if cache_file.exists():
            print(f"  [cached]   {vid} ({filenames[vid]})", flush=True)
            return v, VideoSummary.model_validate_json(cache_file.read_text(encoding="utf-8"))
        t0 = time.time()
        print(f"  [start]    {vid} -> {filenames[vid]} | {v['title']}", flush=True)
        last_exc: Optional[Exception] = None
        for c_idx, client in enumerate(clients):
            try:
                summary = summarize_video(client, v, subs_dir)
                # Ensure track matches bracketed title when explicitly stated
                inferred = infer_track(v["title"])
                if inferred in {"AI", "Data", "Engineering", "Cybersecurity", "Platforms"}:
                    summary.track = inferred
                cache_file.write_text(summary.model_dump_json(indent=2), encoding="utf-8")
                print(f"  [done]     {vid} in {time.time()-t0:.1f}s ({len(summary.sharings)} sharings)", flush=True)
                return v, summary
            except Exception as exc:
                last_exc = exc
                print(f"  [key {c_idx+1} failed] {vid}: {exc}", flush=True)
        raise last_exc  # type: ignore[misc]

    results: list[tuple[dict, Optional[VideoSummary]]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(process_one, v) for v in videos]
        for fut in futs:
            results.append(fut.result())

    # Sort newest first, then by title
    results.sort(key=lambda pair: (pair[0]["upload_date"], pair[0]["title"]), reverse=True)

    records: list[dict] = []
    for v, summary in results:
        vid = v["id"]
        if summary is None:
            records.append(existing_by_id[vid])
            continue
        fname = filenames[vid]
        md_text = render_markdown(v, summary, fname)
        (SUMMARIES_DIR / fname).write_text(md_text, encoding="utf-8")

        ud = v["upload_date"]
        date_str = f"{ud[:4]}-{ud[4:6]}-{ud[6:]}"
        clean_title = v["title"].replace("\u200b", "").strip()
        records.append({
            "id": vid,
            "date": date_str,
            "filename": fname,
            "markdown_path": f"summaries/{fname}",
            "title": clean_title,
            "track": summary.track,
            "duration": v["duration_string"],
            "duration_seconds": v["duration"],
            "url": v["url"],
            "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
            "view_count": v.get("view_count"),
            "executive_summary": summary.executive_summary,
            "key_themes": summary.key_themes,
            "overall_takeaways": summary.overall_takeaways,
            "sharings": [s.model_dump() for s in summary.sharings],
        })

    compiled_md = render_compiled_pointers(records, window_label=window_label)
    (SUMMARIES_DIR / "compiled-pointers.md").write_text(compiled_md, encoding="utf-8")

    payload = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "model": MODEL,
        "playlist_url": PLAYLIST_URL,
        "window_label": window_label,
        "total_videos": len(records),
        "total_sharings": sum(len(r["sharings"]) for r in records),
        "skipped_videos": skipped,
        "videos": records,
    }
    (DATA_DIR / "summaries.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nAll done! Wrote {len(records)} records + compiled-pointers.md + data/summaries.json.")


if __name__ == "__main__":
    main()
