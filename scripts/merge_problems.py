#!/usr/bin/env python3
"""Merge generated roadmap problems with the original binary-tree viewer data."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GENERATED = ROOT / "src" / "data" / "generated"
ORIGINAL = ROOT / "src" / "data" / "problems.json"
OUT = ROOT / "src" / "data" / "problems.json"

ORIGINAL_TREE_IDS = {
    "94", "144", "145", "104", "100", "226", "101", "112", "110", "543",
    "102", "199", "98", "230", "235", "236", "105", "114", "124", "297", "99",
}


def load_generated():
    problems = {}
    for path in sorted(GENERATED.glob("*.json")):
        for problem in json.loads(path.read_text()):
            problems[str(problem["id"])] = problem
    return problems


def normalize_original(problem):
    item = dict(problem)
    item["id"] = str(item["id"])
    if "treeNodes" in item and "defs" not in item:
        item["defs"] = item["treeNodes"]
    if item["id"] == "99":
        item["difficulty"] = "Medium"
        item["concept"] = "Inorder traversal"
    return item


def main():
    generated = load_generated()
    original = {}
    if ORIGINAL.exists():
        for problem in json.loads(ORIGINAL.read_text()):
            original[str(problem["id"])] = normalize_original(problem)

    merged = dict(generated)
    for problem_id, problem in original.items():
        if problem_id in ORIGINAL_TREE_IDS:
            current = merged.get(problem_id, {})
            kept = dict(problem)
            if current.get("shortTitle") and not kept.get("shortTitle"):
                kept["shortTitle"] = current["shortTitle"]
            merged[problem_id] = kept

    ordered = [merged[key] for key in sorted(merged, key=lambda value: int(value))]
    OUT.write_text(json.dumps(ordered, indent=2) + "\n")
    print(f"wrote {len(ordered)} problems to {OUT}")


if __name__ == "__main__":
    main()
