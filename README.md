# STACK Meetups Compendium (Jan 2026 – Nov 2026)

Practitioner-grade summaries and compiled key pointers (**Challenge to Solve**, **Solution**, **Lessons Learnt**, and **Key Pointers**) for GovTech Singapore's [STACK Meetups playlist](https://youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE) (Jan 2026 – Nov 2026, covering 6 months prior to July 2026 through November 2026), generated using the **Gemini Interactions API** (`gemini-helium`) and published as a GitHub Pages site.

**Live GitHub Pages site:** https://eitri-edd.github.io/stacked-meetup/

## STACK Glass — compendium theme

The compendium pairs an editorial layout with an atmospheric frosted dark-blue glass theme (and an independent light mode): a top navigation bar, glass hero and archive overview, responsive video-card grid, compiled key pointers, and a full-screen report reader.

- **Compiled key pointers:** filter individual sharings by track, keyword-matched topic, speaker, reporting dimension, and text search. Topic cards count matching sharings across the archive; a sharing can match more than one topic. Topic rules are transparent, heuristic keyword patterns in `app.js`, not new AI-generated conclusions.
- **Session archive:** browse original recordings, executive summaries, overall takeaways and speaker chapters. Every individual sharing exposes its original four reporting dimensions and source Markdown.
- **Full-screen report reader:** watch the original YouTube recording at the sharing timestamp using the privacy-enhanced player (loaded only when requested). The video and chapter list sit alongside the complete report on desktop and above it on mobile. Select chapters to read their report; an already-playing recording seeks to the newly selected chapter. The external timestamped YouTube link is always available if embedding is blocked.
- **Compare insights:** select up to three sharings and compare their original Challenge to Solve, Solution, Lessons Learnt and Key Pointers side by side. This preserves source attribution rather than inventing a cross-session synthesis.
- **Direct links:** existing `#session=2026-08-18` URLs remain supported. A sharing can be linked with `#session=2026-08-18&sharing=1` (zero-based sharing index); same-date sessions retain distinct filenames.
- **2026 Year in Review slideshow (`year-in-review.html`):** a 10-slide interactive presentation deck linked from the main header, hero, and footer that synthesizes all 23 sessions across key challenges, flagship products, technical innovations, agency work, track deep dives, and a live-filterable 23-video atlas with direct links into each compendium report.
- Responsive layout, keyboard-accessible controls and light/dark mode. The site remains static, with no additional runtime dependency.

### Run locally and check

From the repository root:

```sh
python3 -m http.server 8000
# Open http://localhost:8000
node --check app.js
node --test tests/workbench.test.cjs
```

The dependency-free Node tests check archive coverage, topic rules, filters, pagination, default editorial archive, modal reader navigation, deep links, generated timestamped video markup, comparisons and HTML escaping. They do not replace interactive browser/layout or live YouTube playback testing.

## Archive Contents

- **Interactive Insights Workbench:** [`index.html`](./index.html) (`styles.css`, `app.js`, `data/summaries.json`)
- **Compiled Cross-Session Pointers:** [`summaries/compiled-pointers.md`](./summaries/compiled-pointers.md)
- **Individual Session Summaries (`<date>.md`):**

| Date | Track | Meetup Session | Summary File |
| :--- | :--- | :--- | :--- |
| 2026-11-05 | Cybersecurity | STACK Meetup [Cybersecurity] - Jul 2026 | [`summaries/2026-11-05.md`](./summaries/2026-11-05.md) |
| 2026-11-02 | Cybersecurity | STACK Meetup [Cybersecurity] - Oct 2026 | [`summaries/2026-11-02.md`](./summaries/2026-11-02.md) |
| 2026-10-02 | Data | STACK Meetup [Data]: From Data to Meaning – Building the Context Layer | [`summaries/2026-10-02.md`](./summaries/2026-10-02.md) |
| 2026-09-15 | Engineering | STACK Meetup [Engineering]: Composing a Digital Service Using Platform Products | [`summaries/2026-09-15.md`](./summaries/2026-09-15.md) |
| 2026-09-08 | AI | STACK Meetup [AI]: Practical Controls for Trusted LLMs and AI Systems | [`summaries/2026-09-08.md`](./summaries/2026-09-08.md) |
| 2026-09-03 | Data | STACK Meetup [Data]: Data Standards that Scale - AI-enabled Data Engineering | [`summaries/2026-09-03.md`](./summaries/2026-09-03.md) |
| 2026-08-18 | Engineering | STACK Meetup [Engineering]: Developer Productivity for the AI Native | [`summaries/2026-08-18.md`](./summaries/2026-08-18.md) |
| 2026-08-11 | AI | STACK Meetup [AI]: Operational Bottlenecks in Production AI | [`summaries/2026-08-11.md`](./summaries/2026-08-11.md) |
| 2026-08-04 | Data | STACK Meetup [Data]: Trusted Data for AI and Agentic Workflows | [`summaries/2026-08-04.md`](./summaries/2026-08-04.md) |
| 2026-07-07 | Engineering | STACK Meetup [Engineering]: The Rebuilding of Singpass’ Infrastructure Platform | [`summaries/2026-07-07-engineering.md`](./summaries/2026-07-07-engineering.md) |
| 2026-07-07 | AI | STACK Meetup [AI]: Delivering AI as a Capability | [`summaries/2026-07-07-ai.md`](./summaries/2026-07-07-ai.md) |
| 2026-06-04 | Cybersecurity | STACK Meetup [Cybersecurity] - May 2026 | [`summaries/2026-06-04-cybersecurity-may-2026.md`](./summaries/2026-06-04-cybersecurity-may-2026.md) |
| 2026-06-04 | Cybersecurity | STACK Meetup [Cybersecurity] - Mar 2026 | [`summaries/2026-06-04-cybersecurity-mar-2026.md`](./summaries/2026-06-04-cybersecurity-mar-2026.md) |
| 2026-06-03 | Cybersecurity | STACK Meetup [Cybersecurity] - Sept 2025 | [`summaries/2026-06-03-cybersecurity-sept-2025.md`](./summaries/2026-06-03-cybersecurity-sept-2025.md) |
| 2026-06-03 | Cybersecurity | STACK Meetup [Cybersecurity] - Oct 2025 | [`summaries/2026-06-03-cybersecurity-oct-2025.md`](./summaries/2026-06-03-cybersecurity-oct-2025.md) |
| 2026-06-03 | Cybersecurity | STACK Meetup [Cybersecurity] - Jan 2026 | [`summaries/2026-06-03-cybersecurity-jan-2026.md`](./summaries/2026-06-03-cybersecurity-jan-2026.md) |
| 2026-05-22 | Engineering | STACK Meetup [Engineering]: Balancing Stability and Agility in a Multi-Product Ecosystem | [`summaries/2026-05-22.md`](./summaries/2026-05-22.md) |
| 2026-05-13 | AI | STACK Meetup [AI]: Scaling Production AI Agents from Prototype to Enterprise | [`summaries/2026-05-13.md`](./summaries/2026-05-13.md) |
| 2026-05-06 | Data | STACK Meetup [Data]: Engineering Data Quality You Can Trust | [`summaries/2026-05-06.md`](./summaries/2026-05-06.md) |
| 2026-04-09 | AI | STACK Meetup [AI]: Why Data Reality Shapes AI Development and Outcomes | [`summaries/2026-04-09.md`](./summaries/2026-04-09.md) |
| 2026-04-01 | Data | STACK Meetup [Data]: Data Standards that Scale – Building Reliable Data Pipelines | [`summaries/2026-04-01.md`](./summaries/2026-04-01.md) |
| 2026-03-25 | Platforms | STACK Meetup [Platforms]: Explore the Evolving Landscape of Workflow Executions | [`summaries/2026-03-25.md`](./summaries/2026-03-25.md) |
| 2026-03-12 | AI | STACK Meetup [AI]: From AI Ambition to Action | [`summaries/2026-03-12.md`](./summaries/2026-03-12.md) |

> **Notes on naming & coverage:**
> - Multiple meetups uploaded on the same date (`2026-07-07`, `2026-06-04`, and `2026-06-03`) are disambiguated with track and edition slugs (e.g., `2026-07-07-ai.md`, `2026-06-04-cybersecurity-may-2026.md`) to avoid filename collisions.
> - *STACK Meetup [Cybersecurity] - Sep 2026* (`2026-11-04`, no YouTube captions) was skipped per request.

## Regenerating Summaries

```bash
pip install -U google-genai yt-dlp
export GEMINI_API_KEY2="<your-gemini-api-key>"
python3 scripts/summarize_playlist.py
```

Pass `--cached-only` to regenerate Markdown and JSON outputs from already-cached Gemini responses without making new API calls.