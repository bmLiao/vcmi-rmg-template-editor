# Random map template editor

[繁體中文](README.zh-Hant.md)

A visual editor for Heroes of Might and Magic III random map templates. Click a zone on the map to change its settings instead of editing text files. Made for [VCMI](https://vcmi.eu), with support for HotA and HD.

**[Use it online](https://bmliao.github.io/vcmi-rmg-template-editor/)**. Nothing to install, and your files are not uploaded.

<p align="center"><a href="https://bmliao.github.io/vcmi-rmg-template-editor/"><img src="docs/images/main-en.gif" width="360" alt="The editor on a phone: roll the dice, switch between surface and underground, long-press a zone, choose the labels, drag the size of a zone and change its terrain, with the map following each step"></a></p>

- **See changes right away:** the map updates as soon as you change a setting.
- **On a computer or a phone:** the layout adapts to the size of the screen.
- **Four languages:** English, Traditional Chinese, Simplified Chinese and Russian.

The preview map is a simplified simulation and will differ from the maps the game generates.

## Edit on the map

Roll the dice for another layout, switch between surface and underground at the top right, point at a zone for its details, click it to edit it, and zoom in with the wheel.

![The dice roll a new map, a button shows the underground and the surface again, the pointer shows what is in a zone, a click opens its settings, the map follows the size slider, and the wheel zooms in](docs/images/map-en.gif)

## Choose what the map shows

Towns, roads, guards, gates, mines and treasure can each be switched on and off. With Mods on, zones can also use Highlands, Wasteland, Dunes and Asphalt, and the note lists the mod each one needs.

![Treasure, mines, roads and towns are switched off and on again, then the Mods switch changes the random terrains](docs/images/show-en.gif)

## Add and export templates

![The Add template menu with Copy this template and Import file, and the Export template menu with VCMI .json, HotA .h3t, HD rmg.txt and Save to VCMI](docs/images/files-en.gif)

| Format | Open | Export |
| --- | --- | --- |
| VCMI `.json` | Yes | Yes |
| HotA `.h3t` | Yes | Yes, in the format of HotA 1.7 |
| HD `rmg.txt` | Yes | Yes |
| Folder of templates or mods, also mods packed as `Content.zip` | Yes, on a computer | Save to VCMI writes a mod of its own (Chrome or Edge on a computer, with `index.html` opened from your computer) |

- **What you can edit:** player numbers, map size and water; the size, terrain, towns, monsters, mines, treasure and objects of each zone; the links between zones and their guards; and bans of heroes, artifacts, spells and skills.
- **What gets lost:** the formats do not support the same settings. Before an export to HotA or HD, the editor lists what cannot be carried over. See [HotA and HD templates](docs/hota-hd.md).
- **What was tried:** only a few converted templates have been played. See the [test record](docs/testing.md).

## In a narrow window

Scroll down and the map shrinks into a floating window. Drag it out of the way, or tap a zone on it to edit that zone. On a touch screen, long-press the full map to see the details of a zone without selecting it, and slide to see others.

<img src="docs/images/phone-en.gif" width="300" alt="The map becomes a floating window while scrolling, is dragged to the other side, and follows the size slider">

## Documents

| What you want to know | Where to look |
| --- | --- |
| How to start and play a template | [User guide](docs/guide.md) |
| Templates of HotA and HD | [HotA and HD templates](docs/hota-hd.md) |
| Which game versions were tried | [Test record](docs/testing.md) |
| Supported VCMI versions and parameters | [VCMI versions and parameters](docs/parameters.md) |
| How to change this tool | [Development](docs/development.md) |

Technical checks, in Chinese: [engine support](docs/engine-support.md), [template conversion](docs/format-comparison.md), [exported JSON](docs/json-check.md)

## Notice

This is an unofficial personal project derived from VCMI. It is not affiliated with the VCMI, HotA or HD Mod teams. The code, interface text and documentation were written with the help of AI (Claude).

## Acknowledgements

Thanks to the [vcmi/vcmi](https://github.com/vcmi/vcmi) project and everyone who contributes to it. The template format, built-in templates, game data lists and map rules (1.8 and 1.7.5) come from or are modeled on that project.

The Chinese names come from [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation) (Traditional) and [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation) (Simplified), and the Russian names from [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus). Thanks to their translators. None of these projects states a license.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).

The five templates in `templates/` are unmodified copies from `Mods/vcmi/Content/config/rmg/` in [VCMI](https://github.com/vcmi/vcmi). The map rules in `src/rules18.js` are adapted from `lib/rmg/` in VCMI, the guard strength formula in `src/core.js` comes from its `ObjectManager`, and the game data lists in `src/data.js` are generated from its configuration files. Copyright of these parts belongs to the VCMI contributors.

The tool contains no graphics, music or code from the game. The game title and item names belong to their respective owners and are not covered by the GPL license.
