# English reference catalogs

Generated from Hermes Agent `main` at commit
`2e349e556acc1dadc841f0c3b1f8d93d30ff3111` (2026-12-26) for review and
translation:

- `en.desktop.json` — Desktop surface text keys: `{ "dotted.key": "English text" }`.
  String-returning functions use positional placeholders (`{0}`, `{1}`, …).
- `en.desktop.structured.json` — arrays, objects and array/object-returning
  functions, with their value kinds and English values. Together with the text
  file it covers the 7,956 keys at the commit above.
- `en.core.json` — core/CLI surface: flattened `locales/en.yaml` (3,704 keys).

They are a *reference only* — the app never reads them. Do not edit them by
hand; regenerate from a newer Hermes checkout when upstream adds keys:

```bash
# checkout with node_modules installed (esbuild is needed for the Desktop one)
node tools/gen-reference-desktop.mjs --repo <hermes-agent checkout>
PYTHONPATH=~/.hermes/hermes-agent python3 tools/gen-reference-core.py --repo <hermes-agent checkout>
```
