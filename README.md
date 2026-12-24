# Random map template editor

[繁體中文](README.zh-Hant.md)

A visual editor for Heroes of Might and Magic III random map templates, made for [VCMI](https://vcmi.eu), with support for HotA and HD.

**[Use it online](https://bmliao.github.io/vcmi-rmg-template-editor/)** on a computer or a phone. Nothing to install, and your files are not uploaded.

<p align="center"><a href="https://bmliao.github.io/vcmi-rmg-template-editor/"><img src="docs/images/main-en.gif" width="360" alt="The editor on a phone: roll the dice, switch between surface and underground, long-press a zone, choose the labels, drag the size of a zone and change its terrain, with the map following each step, then pick a play style for a whole new template, twice, each time with its colour running into the background"></a></p>

## Edit on the map

![The dice roll a new map, a button shows the underground and the surface again, the pointer shows what is in a zone, a click opens its settings, the map follows the size slider, and the wheel zooms in](docs/images/map-en.gif)

## Choose what the map shows

![Treasure, mines, roads and towns are switched off and on again, then the Mods switch changes the random terrains](docs/images/show-en.gif)

## Add and export templates

Opens and exports VCMI `.json`, HotA `.h3t` and HD `rmg.txt`. [What gets lost in a conversion](docs/hota-hd.md)

![The Add template menu with New template and its Randomize switch, Copy this template and Import file, and the Export template menu with VCMI .json, HotA .h3t, HD rmg.txt and Save to VCMI](docs/images/files-en.gif)

## Quick setup (trial)

Pick one of 24 play styles and get a whole new template. The background takes the colour of the style. [All play styles](docs/guide.md#quick-setup)

![Randomize opens six play styles, pointing at one shows its description and layout, the red button deals six others, and choosing one builds a new template and map while its colour runs in around the map like ink in water, and the way back restores the template and the blue](docs/images/quick-en.gif)

## On a phone or in a narrow window

<img src="docs/images/phone-en.gif" width="300" alt="The map becomes a floating window while scrolling, is dragged from the bottom to the top, and follows the size slider">

The preview map is a simplified simulation and will differ from the maps the game generates.

## Documents

- [User guide](docs/guide.md): how to start and play a template
- [HotA and HD templates](docs/hota-hd.md)
- [Test record](docs/testing.md): which game versions were tried
- [VCMI versions and parameters](docs/parameters.md)
- [Development](docs/development.md)
- Technical checks, in Chinese: [engine support](docs/engine-support.md), [template conversion](docs/format-comparison.md), [exported JSON](docs/json-check.md)

## Notice

This is an unofficial personal project derived from VCMI. It is not affiliated with the VCMI, HotA or HD Mod teams. The code, interface text and documentation were written with the help of AI (Claude).

## Acknowledgements

Thanks to the [vcmi/vcmi](https://github.com/vcmi/vcmi) project and everyone who contributes to it. The template format, built-in templates, game data lists and map rules (1.8 and 1.7.5) come from or are modeled on that project.

The Chinese names come from [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation) (Traditional) and [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation) (Simplified), and the Russian names from [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus). Thanks to their translators. None of these projects states a license.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).

These parts come from [VCMI](https://github.com/vcmi/vcmi). Their copyright belongs to the VCMI contributors:

- `templates/`: five unmodified templates from `Mods/vcmi/Content/config/rmg/`.
- `src/rules18.js`: map rules adapted from `lib/rmg/`.
- `src/core.js`: the guard strength formula from `ObjectManager`.
- `src/data.js`: game data lists generated from the VCMI configuration files.

About the game:

- The game title and item names belong to their respective owners and are not covered by the GPL license.
- The tool contains no graphics, music or code from the game.
