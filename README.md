# Random map template editor

[繁體中文](README.zh-Hant.md)

`AI-assisted` `VCMI 1.8 (dev)` `GPL-2.0-or-later`

A browser tool for editing random map templates for Heroes of Might and Magic III. It is made for [VCMI](https://vcmi.eu), the open-source engine, and can also read and export templates of HotA and HD.

**[Use it online](https://bmliao.github.io/vcmi-rmg-template-editor/)**, with nothing to download or install.

[![The editor: the pointer rests on a zone of the map and shows its terrain, monsters, towns, mines and treasure, with the settings of that zone on the right](docs/images/editor-en.png)](https://bmliao.github.io/vcmi-rmg-template-editor/)

## What is a template?

A template is the plan for a random map. It sets how many zones the map has, where players start, how the zones connect, how strong the guards are and how much treasure there is. The game follows it to make a different map each time.

Templates are normally edited as text files or tables. This tool shows them as a map: change a setting and the sketch changes with it.

## What you can do

- **See changes right away:** click a zone on the map to edit it, and roll the dice for other random results. Portals, subterranean gates and guards are marked too. A menu above the map switches between the rules of VCMI 1.8 and 1.7.5.
- **Change the content:** map size, players, towns, monsters, mines, treasure, links and guards. You can also ban heroes, artifacts, spells and skills.
- **Compare the starts:** the tool lists the value of the treasure in each player's starting zone.
- **Read templates from your computer:** choose the `Mods` folder of VCMI or the game folder of HotA or HD, and its templates are listed.
- **Convert formats:** turn HotA's `.h3t` and HD's `rmg.txt` into VCMI's format, or export the other way. The tool tells you when settings cannot be carried over, and where a file has mistakes.
- **Choose a language:** English, Traditional Chinese, Simplified Chinese or Russian. On the first visit, the online version picks Traditional Chinese, Simplified Chinese or English from the language of your browser, usually the same as your system. Once you choose one yourself, that choice is kept in the browser and used from then on.

Files are only handled in your browser and never uploaded.

## Quick start

1. Open the [online version](https://bmliao.github.io/vcmi-rmg-template-editor/), preferably in desktop Chrome or Edge.
2. The first visit offers to read templates from your computer. To try the editor first, select Use built-in templates.
3. Choose a template at the top left, click a zone on the map and change its settings on the right.
4. Select Save in General → Basics.
5. To play it, select Save to VCMI and enable the mod in the VCMI launcher. To pick a certain template in the game, also install the official mod VCMI extras. The steps are in [Use a template in VCMI](docs/guide.md#use-a-template-in-vcmi).

To work offline, download `dist/index.html` and open it in a browser.

## Before you start

- The map is a simplified sketch and will not match the maps the game generates.
- The tool is made for VCMI 1.8, which is still in development and may change. Only one template has been played in the 1.8 development version.
- Only a few templates have been tried in a game or map editor, so back up your own templates first. What was tried is in the [test record](docs/testing.md).
- Settings marked "1.8" need VCMI 1.8 and are missing in 1.7.5. A yellow name with a warning sign marks a setting that VCMI does not use.
- Export the templates that matter to you. Clearing your browsing data also deletes what is kept in the browser.

This is a personal project made with reference to VCMI. It is not connected with the VCMI, HotA or HD Mod teams. The code, interface texts and documents were written with the help of AI (Claude).

## Documents

**Using the editor**

| Document | Content |
| --- | --- |
| [User guide](docs/guide.md) | The screen, buttons, saving, reading folders, using a template in VCMI, limitations |
| [Templates of HotA and HD](docs/hota-hd.md) | Reading and exporting `.h3t` and `rmg.txt`, and which settings are left out |
| [Test record](docs/testing.md) | The game versions tried, the results, and what is not tested yet |

**Technical**

| Document | Content |
| --- | --- |
| [VCMI versions and parameters](docs/parameters.md) | Supported versions, how the map rules differ, and parameters the engine does not support |
| [Development](docs/development.md) | Building, testing, what each file does, adding languages and parameters |
| [Engine support checklist](docs/engine-support.md) (in Chinese) | Item by item, with the steps for a new VCMI release |
| [Comparison of HD and HotA templates](docs/format-comparison.md) (in Chinese) | Conversion results and tests in the games |
| [JSON check](docs/json-check.md) (in Chinese) | Whether a template stays the same after import and export |

## Acknowledgements

Thanks to the [vcmi/vcmi](https://github.com/vcmi/vcmi) project and everyone who contributes to it. The template format, the built-in templates and the game data lists come from that project, and the 1.8 rules of the map sketch are ported from its source.

The Chinese names come from [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation) (Traditional) and [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation) (Simplified), and the Russian names from [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus). Thanks to their translators. None of these projects states a license.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).

The five templates in `templates/` are unmodified copies from `Mods/vcmi/Content/config/rmg/` in [VCMI](https://github.com/vcmi/vcmi). The map rules in `src/rules18.js` are adapted from `lib/rmg/` in VCMI. Copyright of both belongs to the VCMI contributors.

The tool contains no graphics, music or code from the game. The game title and item names belong to their respective owners and are not covered by the GPL license.
