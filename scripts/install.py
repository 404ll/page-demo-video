#!/usr/bin/env python3
"""安装 Skill 的运行文件；不覆盖已有 Skill，不复制仓库历史和展示视频。"""
import argparse
import os
from pathlib import Path
import shutil


def main():
    source = Path(__file__).resolve().parent.parent
    codex_root = Path(os.environ.get("CODEX_HOME", str(Path.home() / ".codex")))
    parser = argparse.ArgumentParser(description="Install page-demo-video without overwriting an existing skill.")
    parser.add_argument("--destination", type=Path, default=codex_root / "skills" / "page-demo-video")
    args = parser.parse_args()
    target = args.destination.expanduser().absolute()
    if target.exists() or target.is_symlink():
        parser.error(f"Destination already exists: {target}")
    if source == target.resolve() or source in target.resolve().parents:
        parser.error("Destination must be outside this repository.")
    target.mkdir(parents=True)
    for name in ["SKILL.md", "agents", "scripts", "references", "assets"]:
        item = source / name
        if item.is_dir():
            shutil.copytree(item, target / name, ignore=shutil.ignore_patterns("node_modules", "out", ".cache", ".DS_Store", "__pycache__"))
        else:
            shutil.copy2(item, target / name)
    print(f"Installed page-demo-video to {target}")


if __name__ == "__main__":
    main()
