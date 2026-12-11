#!/usr/bin/env python3
"""复制独立的页面演示工程，保护已有文件。"""

import argparse
import json
from pathlib import Path
import shutil


def main():
    parser = argparse.ArgumentParser(description="Create an editable page demo video project.")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    target = args.output.expanduser().resolve()
    source = Path(__file__).resolve().parent.parent / "assets" / "remotion-template"
    if target.exists() and (not target.is_dir() or any(target.iterdir())):
        parser.error(f"Output is not an empty directory: {target}")
    shutil.copytree(source, target, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("node_modules", "out", ".cache", ".DS_Store"))
    (target / "public").mkdir(exist_ok=True)
    evidence = {
        "source": {"type": "synthetic", "status": "template-example"},
        "steps": [{"action": "Click Select all", "verified": False,
                   "result": "Template animation selects three checkboxes"}],
        "unverified": ["Replace this example with the requested components and steps."]
    }
    (target / "evidence.json").write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + "\n")
    print(f"Created {target}")
    print("Next: npm ci; npm run check; npm run render; npm run verify")


if __name__ == "__main__":
    main()
