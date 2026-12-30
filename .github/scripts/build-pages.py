#!/usr/bin/env python3
"""Assemble two static Git checkouts without running either site's code."""

import argparse
import json
import shutil
import subprocess
from pathlib import Path

# CI and regression tests are not part of the published website. Preserve all
# other tracked files, as with the original branch-root publishing source.
EXCLUDED = {".github", "tests"}
REQUIRED = ("index.html", "styles.css", "app.js", "data/summaries.json",
            "summaries/compiled-pointers.md")


def tracked_paths(source: Path):
    result = subprocess.run(
        ["git", "-C", str(source), "ls-files", "-z"],
        check=True, capture_output=True,
    )
    for item in result.stdout.split(b"\0"):
        if item:
            yield Path(item.decode("utf-8"))


def copy_site(source: Path, destination: Path, *, production: bool):
    copied = 0
    for relative in tracked_paths(source):
        if relative.parts[0] in EXCLUDED:
            continue
        if production and relative.parts[0] == "dev":
            raise ValueError("The production root reserves /dev for the preview.")
        if relative.is_absolute() or ".." in relative.parts:
            raise ValueError(f"Unsafe tracked path: {relative}")
        src = source / relative
        # Pages artifacts cannot contain symbolic links; never follow them.
        if any((source / Path(*relative.parts[:i])).is_symlink()
               for i in range(1, len(relative.parts) + 1)):
            raise ValueError(f"Symbolic links are not supported: {relative}")
        if not src.is_file():
            raise ValueError(f"Expected a regular tracked file: {relative}")
        dst = destination / relative
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dst)
        if src.read_bytes() != dst.read_bytes():
            raise ValueError(f"Copy verification failed: {relative}")
        copied += 1
    validate_site(destination)
    print(f"{destination}: {copied} files copied and validated")


def validate_site(site: Path):
    for relative in REQUIRED:
        if not (site / relative).is_file():
            raise ValueError(f"Missing required site file: {site / relative}")
    data = json.loads((site / "data/summaries.json").read_text(encoding="utf-8"))
    for video in data["videos"]:
        path = Path(video["markdown_path"])
        if (path.is_absolute() or ".." in path.parts or
                not (site / path).is_file()):
            raise ValueError(f"Missing or unsafe summary path: {path}")
    print(f"{site}: {len(data['videos'])} sessions, "
          f"{sum(len(v['sharings']) for v in data['videos'])} sharings")


def build(main: Path, dev: Path, output: Path):
    if output.exists():
        raise ValueError(f"Output must not already exist: {output}")
    output.mkdir(parents=True)
    copy_site(main, output, production=True)
    copy_site(dev, output / "dev", production=False)
    (output / ".nojekyll").touch(exist_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path)
    parser.add_argument("dev", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    build(args.main.resolve(), args.dev.resolve(), args.output.resolve())
