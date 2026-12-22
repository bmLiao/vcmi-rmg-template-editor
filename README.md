# Random map template editor

[繁體中文](README.zh-Hant.md)

Edit random map templates for Heroes of Might and Magic III on a map instead of in a text file. Made for [VCMI](https://vcmi.eu), with support for HotA and HD.

**[Use it online](https://bmliao.github.io/vcmi-rmg-template-editor/)**. Nothing to install, and your files are not uploaded.

[![The editor: the pointer rests on a zone of the map and shows its terrain, monsters, towns, mines and treasure, with the settings of that zone on the right](docs/images/editor-en.png)](https://bmliao.github.io/vcmi-rmg-template-editor/)

- **See changes right away:** click a zone, change a setting, and the map follows.
- **Read and convert:** open the templates on your computer and convert the formats of VCMI, HotA and HD. Only a few converted templates have been tried; see the [test record](docs/testing.md).
- **Terrains from mods:** pick Highlands, Wasteland, Dunes and Asphalt, and see which mod each one needs.
- **Four languages:** English, Traditional Chinese, Simplified Chinese and Russian.

![The Mods switch is on: the map shows Highlands, Wasteland, Dunes and Asphalt, and the note under the switch lists the mod each terrain needs](docs/images/mods-en.png)

The map is a simplified sketch and will not match the maps the game generates.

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

This is a personal project made with reference to VCMI. It is not connected with the VCMI, HotA or HD Mod teams. The code, interface texts and documents were written with the help of AI (Claude).

## Acknowledgements

Thanks to the [vcmi/vcmi](https://github.com/vcmi/vcmi) project and everyone who contributes to it. The template format, the built-in templates and the game data lists come from that project, and the 1.8 rules of the map sketch are ported from its source.

The Chinese names come from [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation) (Traditional) and [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation) (Simplified), and the Russian names from [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus). Thanks to their translators. None of these projects states a license.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).

The five templates in `templates/` are unmodified copies from `Mods/vcmi/Content/config/rmg/` in [VCMI](https://github.com/vcmi/vcmi). The map rules in `src/rules18.js` are adapted from `lib/rmg/` in VCMI. Copyright of both belongs to the VCMI contributors.

The tool contains no graphics, music or code from the game. The game title and item names belong to their respective owners and are not covered by the GPL license.
