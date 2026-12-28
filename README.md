# hermes-lang-eu — Basque (Euskara) language pack for Hermes Agent

Basque UI translation for [Hermes Agent](https://github.com/NousResearch/hermes-agent):
core (CLI, gateway, approval prompts, tips) and Desktop.

Language pack (`provides_locales: [eu]`): YAML catalogs plus structured Desktop
values registered through `desktop/plugin.js`. Runtime has no Python code,
network, hooks or tools; the repository includes development tools to regenerate
references and validate the pack. Installing it never changes `display.language`
— you opt in with `hermes config set display.language eu`.

## Coverage

Partial catalogs by design: any key the pack does not carry falls back to the
English string, so the UI is usable at every stage.

| Surface  | File                   | Translated keys          | English catalog keys | Notes                                                     |
| -------- | ---------------------- | ------------------------ | -------------------- | --------------------------------------------------------- |
| Desktop  | `locales/eu.desktop.yaml` + `structured/eu.desktop.json` | 4287 YAML + 6 structured | 7956 | Reference commit `2e349e556acc1dadc841f0c3b1f8d93d30ff3111` |
| Core/CLI | `locales/eu.yaml`         | 354                      | 3704                 | CLI, gateway, approval prompts, tips                       |
| TUI      | —                         | 0                        | —                    | not translated yet (`eu.tui.yaml` missing)                  |

`hermes plugins validate <dir>` checks every key against the English catalogs
of the Hermes version you run.

## Install

From the Hermes plugin catalog (once the catalog entry is merged):

```bash
hermes plugins install bingenm/hermes-lang-eu
```

Or straight from this repository:

```bash
git clone https://github.com/bingenm/hermes-lang-eu ~/.hermes/plugins/hermes-lang-eu
hermes plugins enable hermes-lang-eu
hermes config set display.language eu
```

Then restart the gateway (`hermes gateway restart`) or reconnect the Desktop
app. The language picker (Desktop: Settings → Appearance → Language) lists
**Euskara**; pick it there to switch per profile.

### Without the plugin (user overlay)

The locale YAMLs work by themselves as a profile overlay, read on every call
(no restart and no plugin load):

```bash
mkdir -p ~/.hermes/locales
cp locales/eu.yaml locales/eu.desktop.yaml ~/.hermes/locales/
hermes config set display.language eu
```

The overlay alone shows the picker entry as `eu`; the plugin also supplies the
endonym *Euskara*.

## Layout

```
plugin.yaml                 # manifest: provides_locales [eu], requires_hermes >=0.21.6
locales/eu.yaml             # core surface  (dotted keys)
locales/eu.desktop.yaml     # desktop text surface (dotted keys)
structured/eu.desktop.json  # array/object/function-array Basque overrides
desktop/plugin.js           # generated structured Desktop locale registration
reference/en.desktop.json   # English text source per Desktop key
reference/en.desktop.structured.json # English value kinds for structured keys
reference/en.core.json      # English source text per core key (reference only)
tools/missing.py            # list untranslated keys with their English text
tools/gen-reference-desktop.mjs  # rebuild Desktop English references
tools/gen-desktop-plugin.mjs     # rebuild desktop/plugin.js from structured JSON
tools/gen-reference-core.py      # rebuild core English reference
```

## Continuing the translation

Work one section at a time. List the untranslated keys of a surface with their
English source:

```bash
PYTHONPATH=~/.hermes/hermes-agent python3 tools/missing.py desktop assistant.
PYTHONPATH=~/.hermes/hermes-agent python3 tools/missing.py core
```

When upstream Hermes adds new strings, refresh the English reference from a
newer checkout first (then `missing.py` lists the new keys):

```bash
node tools/gen-reference-desktop.mjs --repo <hermes-agent checkout>
PYTHONPATH=~/.hermes/hermes-agent python3 tools/gen-reference-core.py --repo <hermes-agent checkout>
```

Add the Basque strings to `locales/eu.desktop.yaml` (or `locales/eu.yaml`) —
same dotted key, plain string, keep `{0}`/`{1}` placeholders — and validate:

```bash
hermes plugins validate .
```

Deploy to a running install (no restart needed with the overlay copy; the
plugin copy keeps the Euskara endonym):

```bash
cp locales/eu.yaml locales/eu.desktop.yaml ~/.hermes/locales/
cp locales/eu.yaml locales/eu.desktop.yaml ~/.hermes/plugins/hermes-lang-eu/locales/

# Structured array/object values: standalone Desktop plugin (avoids a duplicate
# unified desktop half when the standalone copy is present).
mkdir -p ~/.hermes/desktop-plugins/hermes-lang-eu
cp desktop/plugin.js ~/.hermes/desktop-plugins/hermes-lang-eu/plugin.js
```

### Array/funtzio-baleak

YAML katalogoa testu-baleetarako da: array, objektu eta array-a itzultzen
duten funtzio-baleak ez dira string bakar batean concatenatu behar. Horien
itzulpenak `structured/eu.desktop.json`-n gorde (`type`: `array`, `function-array`
edo `function-object`) eta plugin-a berregin:

```bash
node tools/gen-desktop-plugin.mjs
node --check desktop/plugin.js
```

`tools/gen-reference-desktop.mjs` ere `reference/en.desktop.structured.json`
sortzen du balio-motak mantentzeko; `tools/missing.py` testu- eta egitura-gakoak
batera kontatzen ditu. `tools/gen-desktop-plugin.mjs` array-kopurua, gakoak eta
`{0}` placeholder-ak erreferentziarekin egiaztatzen ditu. Ez kopiatu
array-baleak YAML-ra komaz concatenatuta.

## Notes

- Keys are dotted paths matching the English catalogs (`common.copy`, …).
  Values are plain strings; function-valued English entries use positional
  `{0}`, `{1}`, … placeholders.
- Basque number agreement: counts use the singular form (`${count} mezu`).
- `reference/` is generated from upstream Hermes (`reference/README.md` notes
  the commit); regenerate it when upstream adds keys.

## License

MIT — see [LICENSE](LICENSE).
