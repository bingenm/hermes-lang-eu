#!/usr/bin/env python3
"""List keys of a surface that the Basque pack has not translated yet.

Usage:
    python3 tools/missing.py desktop [prefix] [--no-source]
    python3 tools/missing.py core [prefix] [--no-source]

Reads reference/en.<surface>.json (English source text, dotted keys) and
locales/eu.<surface>.yaml (the pack). Prints the count, then
``key<TAB>English source text`` for each missing key (use ``prefix`` like
``assistant.`` or ``settings.`` to work one section at a time).

YAML parsing: run it with Hermes's runtime on PYTHONPATH so ``hermes_yaml``
resolves (plain PyYAML works too when installed):

    PYTHONPATH=~/.hermes/hermes-agent python3 tools/missing.py desktop assistant.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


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


def main(argv):
    if not argv or argv[0] not in ("desktop", "core"):
        print(__doc__.strip())
        return 2
    surface = argv[0]
    rest = [a for a in argv[1:] if not a.startswith("--")]
    with_source = "--no-source" not in argv
    prefix = rest[0] if rest else ""

    reference = json.loads((ROOT / "reference" / f"en.{surface}.json").read_text(encoding="utf-8"))
    structured_reference = {}
    structured_pack = {}
    if surface == "desktop":
        structured_reference_file = ROOT / "reference" / "en.desktop.structured.json"
        if structured_reference_file.is_file():
            structured_reference = json.loads(structured_reference_file.read_text(encoding="utf-8"))
        structured_pack_file = ROOT / "structured" / "eu.desktop.json"
        if structured_pack_file.is_file():
            structured_pack = json.loads(structured_pack_file.read_text(encoding="utf-8"))
    # Structured entries are real translations too; do not report them missing
    # merely because the text-only YAML catalog cannot carry their value shape.
    reference = {**reference, **structured_reference}
    pack_file = ROOT / "locales" / (f"eu.{surface}.yaml" if surface == "desktop" else "eu.yaml")
    pack = flatten(_yaml().safe_load(pack_file.read_text(encoding="utf-8-sig")) or {})
    pack.update(structured_pack)

    missing = [key for key in sorted(reference) if key not in pack and key.startswith(prefix)]
    total = len([k for k in reference if k.startswith(prefix)])
    print(f"{surface}: {len(pack)} translated, {len(missing)} of {total} missing"
          + (f" under '{prefix}'" if prefix else ""), file=sys.stderr)

    for key in missing:
        value = reference[key]
        text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
        text = text.replace("\n", "\\n")
        print(f"{key}\t{text}" if with_source else key)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
