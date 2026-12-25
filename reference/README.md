# English reference catalogs

Generated from Hermes Agent `main` at commit
`2e349e556acc1dadc841f0c3b1f8d93d30ff3111` (2026-12-26) for review and
translation:

- `en.desktop.json` — Desktop surface: `{ "dotted.key": "English text" }` for
  all 7,956 keys of `locales/_keys.desktop.json`. Function-valued English
  entries are rendered with positional placeholders (`{0}`, `{1}`, …).
- `en.core.json` — core/CLI surface: flattened `locales/en.yaml` (3,704 keys).

They are a *reference only* — the app never reads them. Do not edit them by
hand; regenerate from a newer Hermes checkout when upstream adds keys:

```bash
# checkout with node_modules installed (esbuild is needed for the Desktop one)
node tools/gen-reference-desktop.mjs --repo <hermes-agent checkout>
PYTHONPATH=~/.hermes/hermes-agent python3 tools/gen-reference-core.py --repo <hermes-agent checkout>
```
