# hermes-lang-eu — Basque (Euskara) language pack for Hermes Agent

Basque UI translation for [Hermes Agent](https://github.com/NousResearch/hermes-agent):
core (CLI, gateway, approval prompts, tips) and Desktop.

Manifest-only language pack (`provides_locales: [eu]`): two YAML catalogs, no
Python code, no network, no hooks, no tools. Installing it never changes
`display.language` — you opt in with `hermes config set display.language eu`.

## Coverage

Partial catalogs by design: any key the pack does not carry falls back to the
English string, so the UI is usable at every stage.

| Surface  | File                   | Translated keys | English catalog keys | Notes                                                     |
| -------- | ---------------------- | --------------- | -------------------- | --------------------------------------------------------- |
| Desktop  | `locales/eu.desktop.yaml` | 2998         | 7906                 | Reference commit `064c0c9df2d1df27a813b5978bcd11fd757dcb2d` |
| Core/CLI | `locales/eu.yaml`         | 354          | 3680                 | CLI, gateway, approval prompts, tips                       |
| TUI      | —                         | 0            | —                    | not translated yet (`eu.tui.yaml` missing)                  |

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
plugin.yaml               # manifest: provides_locales [eu], endonym Euskara
locales/eu.yaml           # core surface  (dotted keys, flat)
locales/eu.desktop.yaml   # desktop surface (dotted keys, flat)
```

## Notes

- Keys are dotted paths matching the English catalogs (`common.copy`, …).
  Values are plain strings; function-valued English entries use positional
  `{0}`, `{1}`, … placeholders.
- Basque number agreement: counts use the singular form (`${count} mezu`).
- Translation glossary and review workflow live in the maintainer's notes.

## License

MIT — see [LICENSE](LICENSE).
