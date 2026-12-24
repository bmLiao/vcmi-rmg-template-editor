# Development

[Back to the README](../README.md) · [繁體中文](development.zh-Hant.md)

Requires Node.js 20 or later. There are no other dependencies.

```bash
npm run build
```

```bash
npm test
```

Live preview at `http://localhost:8123`; changes in `src/` or `templates/` are built and shown right away:

```bash
npm run dev
```

To look at the page on a phone in the same Wi-Fi, open `http://<IP of your computer>:8124`. Other devices in that network can open it too, but see nothing except the editor page.

```bash
npm run phone
```

To test with more of the official templates, set `VCMI_RMG` to their folder:

```bash
VCMI_RMG=/path/to/vcmi/Mods/vcmi/Content/config/rmg/heroes3 npm test
```

| Path | Purpose |
| --- | --- |
| `src/core.js` | Reads templates and simulates the map |
| `src/rules18.js` | Zone placement, border and road rules of VCMI 1.8, ported from the VCMI source |
| `src/export.js` | Reads and writes HotA `.h3t` and `rmg.txt` |
| `src/quick.js` | Quick setup: the zones and contents of each direction are in `THEMES`; a new one also needs a drawing in `ORB` of `src/shell.html` |
| `src/lang.js` | Interface languages |
| `src/names.js` | Names of artifacts, spells, skills, creatures, heroes, map objects, dwellings and game settings |
| `src/data.js` | Lists of those items and the game settings, written by the next script |
| `scripts/update-data.js` | Updates `src/data.js` from the VCMI source |
| `src/shell.html` | Layout, drawing and controls |
| `src/icon.svg` | Icon of the tab and the title, put into the page by the build |
| `src/objects.js` | Controls for custom objects |
| `templates/` | Built-in templates, listed in `PRESETS` in `scripts/build.js` |
| `index.html` | Entry page of the online version, leads to `dist/index.html` |
| `scripts/build.js` | Combines everything into `dist/index.html` |
| `scripts/dev.js` | Live preview |
| `test/editor.test.js` | Tests for reading templates, the simulation and the build |
| `scripts/record.js`, `scripts/gif.js` | Records the animated pictures of the README with Chrome: `node scripts/record.js` |
| `scripts/compare-formats.js` | Checks converted HD and HotA templates |
| `scripts/check-support.js` | Checks which parameters VCMI supports |
| `docs/testing.md` | Record of tests in the games (both languages) |
| `docs/json-check.md` | Results of the JSON check (in Chinese) |
| `docs/format-comparison.md` | Comparison of converted HD and HotA templates (in Chinese), checked with `scripts/compare-formats.js` |
| `docs/engine-support.md` | Checklist of unsupported parameters (in Chinese), written by `scripts/check-support.js` |

Rebuild after changing `src/` or `templates/`, and commit `dist/index.html` with the change.

## Adding an interface language

Copy the `en` block in `src/lang.js` and `src/names.js`, change its code and `name`, translate the values and rebuild. Keep placeholders such as `{zone}` as they are. Missing texts fall back to English.

## Adding parameters

The editor offers controls for every template parameter, also for those the engine does not support.

Check the VCMI source, add the control anyway, wrap its name in `flag('unused', ...)` (a yellow warning) or `flag('newer', ...)` (a "1.8" mark, for parameters missing in 1.7.5) in `src/shell.html` if needed, and add it to the table in [parameters.md](parameters.md) (both languages). `scripts/update-data.js` marks the settings by itself.
