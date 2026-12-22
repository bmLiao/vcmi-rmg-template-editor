# Test record

[Back to README](../README.md)　[繁體中文](testing.zh-Hant.md)

What was tried in the games and map editors on December 22 and 23, 2026, on Windows 11.

| Environment | What was tried | Result |
| --- | --- | --- |
| VCMI 1.8 development version | Portals and new parameters of 1.8, one template | Generated 3 maps; the one played started normally |
| VCMI 1.8 development version | Highlands, Wasteland, Dunes and Asphalt from mods, one template | Generated 5 maps; one was opened in the game and fully revealed |
| Map editor of the VCMI 1.8 development version | 30 official templates, compared with the sketch | Similar areas, positions and numbers of passages, see the [comparison](parameters.md#rules-of-the-map-sketch) |
| VCMI 1.7.5 | 4 HotA templates and 1 HD template, converted and played | All generated a map and started a game |
| HotA 1.8.1 with HD Mod | An exported `.h3t`, one template | Generated a map and started a game |
| Original Shadow of Death map editor | An exported `rmg.txt`, one template | Generated a map |

Details for HotA, HD and 1.7.5 are in the [comparison of converted templates](format-comparison.md#實測) (in Chinese).

## Converted templates

| Direction | Result |
| --- | --- |
| HotA → VCMI | 4 templates started a game in VCMI 1.7.5 |
| HD → VCMI | 1 template started a game in VCMI 1.7.5 |
| VCMI → HotA (`.h3t`) | 1 template started a game in HotA with HD Mod |
| VCMI → HD (`rmg.txt`) | 1 template generated a map in the original Shadow of Death map editor; not tried in HD |
| HotA ↔ HD | Not tried |

Only loading, map generation and the rough layout were checked, not each guard, treasure or number of towns.

## VCMI 1.8 development version

One template (size M, 2 players, 4 zones) was tested with development version `f6f3cd2`, using only fields that the editor writes. Three maps were generated with different seeds, and one of them was played.

| | Result |
| --- | --- |
| Links of type Portal and One-way portal | Present in all 3 maps, with the right object at each end |
| Monsters joining | General and zone settings were both written to the guards |
| Required objects, seer huts and boxes with set content | At least the set number in all 3 maps |
| Custom boxes among random treasure | Value and limit work. They rarely appear when treasure piles are worth up to 6,000, and appear reliably at up to 9,000 |
| Computer against computer | Ended with a winner on day 45, without a crash |
| Playing | The map loaded, and once the guard had left, a hero walked through the portal to the other end |

- The game loaded a map made by the map editor. Picking a template in the game needs a mod, see [Pick a template in the game](guide.md#pick-a-template-in-the-game). That has not been tried with 1.8.
- Spell scrolls, objects near the center, `penroseTileScale` and `townsIgnoreGuards` were in the template too. They loaded without errors, but their effects were not checked one by one.

## Terrains from mods

Also with `f6f3cd2`: one template with 12 zones, size XL with underground, 2 players, and zone sizes from 3 to 60. The mods were Horn of the Abyss 1.8.005, Dunes terrain 1.1.3 (in Pavilion) and Asphalt terrain 1.3.8. Every zone of the 5 maps matched its setting, and the game gave no warnings about the template.

| Setting of the zone | Result |
| --- | --- |
| Only one of the terrains | That terrain |
| Only these four | One of the four |
| All original terrains excluded | Only terrains from mods |
| Dunes, underground | Subterranean |
| Snow and a terrain whose mod is missing | Snow |

This template was written by hand with the fields and IDs that the editor writes. It was only tried in 1.8, not in 1.7.5.

## Not tested yet

- Shadow of Death with HD Mod
- Converting between HotA and HD templates
- Playing converted templates in VCMI 1.8
- Enabling the mod in the VCMI launcher
- Picking a template with VCMI extras in 1.8
- Terrains from mods in VCMI 1.7.5, and exported to HotA
- VCMI on macOS, Linux and phones

If you have tried any of these, please report it in [GitHub Issues](https://github.com/bmLiao/vcmi-rmg-template-editor/issues) with the template, the game version and the result.
