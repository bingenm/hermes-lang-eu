#!/usr/bin/env python3
"""Regenerate reference/en.core.json from a Hermes Agent checkout's locales/en.yaml.

Usage:
    python3 tools/gen-reference-core.py [--repo PATH] [--out PATH]

--repo   Hermes Agent checkout (default: $HERMES_REPO, else
         ~/Dokumentuak/Hermes-Agent-Itzulpenak/hermes-agent, else
         ~/.hermes/hermes-agent)
--out    default: ../reference/en.core.json beside this script

YAML parsing: run with Hermes's runtime on PYTHONPATH so ``hermes_yaml``
resolves (plain PyYAML works too when installed):

    PYTHONPATH=~/.hermes/hermes-agent python3 tools/gen-reference-core.py
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

HERE = Path(__file__).resolve().parent


def _yaml():
    try:
        import hermes_yaml as yaml  # Hermes runtime
        return yaml
    except ImportError:
        import yaml  # PyYAML
        return yaml


def flatten(node, prefix="", out=None):
    out = {} if out is None else out
    if isinstance(node, dict):
        for key, value in node.items():
            flatten(value, f"{prefix}.{key}" if prefix else str(key), out)
    elif isinstance(node, str):
        out[prefix] = node
    return out


def default_repo() -> Path:
    candidates = [
        os.environ.get("HERMES_REPO"),
        str(Path.home() / "Dokumentuak/Hermes-Agent-Itzulpenak/hermes-agent"),
        str(Path.home() / ".hermes/hermes-agent"),
    ]
    for candidate in candidates:
        if candidate and (Path(candidate) / "locales/en.yaml").is_file():
            return Path(candidate)
    return Path(candidates[1])


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--repo", default=str(default_repo()))
    parser.add_argument("--out", default=str(HERE.parent / "reference" / "en.core.json"))
    args = parser.parse_args()

    en_yaml = Path(args.repo) / "locales" / "en.yaml"
    if not en_yaml.is_file():
        print(f"No locales/en.yaml under {args.repo} — pass --repo PATH")
        return 1
    data = _yaml().safe_load(en_yaml.read_text(encoding="utf-8-sig")) or {}
    flat = dict(sorted(flatten(data).items()))
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(flat, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {out} ({len(flat)} keys) from {args.repo}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
