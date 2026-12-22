# VCMI versions and parameters

[Back to the README](../README.md) · [繁體中文](parameters.zh-Hant.md)

## VCMI version

Made for **VCMI 1.8**, which is in development (`5f7a0bced`, 20 December 2026), and compatible with release 1.7.5.

- **Parameters** follow the template format of 1.8. Those missing in 1.7.5 have a "1.8" mark; see [Parameters that need VCMI 1.8](#parameters-that-need-vcmi-18).
- **Testing:** templates have been tried in the game with 1.7.5 and the 1.8 development version. See the [results for 1.8](#tests-with-18).
- **1.8 may still change** before its release, both in parameters and in map rules.
- **For a newer version**, follow the steps in [engine-support.md](engine-support.md) (in Chinese).

## Rules of the map sketch

The menu at the right end of the title bar switches between two sets of map rules (`1.8` or `1.7.5`). They only affect the sketch and the treasure estimates, never the template.

| | 1.8 (default) | 1.7.5 |
| --- | --- | --- |
| Zone area | In proportion to the size value | In proportion to the square of the size value |
| Zone positions | Best of 8 layouts, with the fewest portals; starting zones are kept apart | Linked zones are pulled together; starting zones are not pushed apart |
| Zone borders | Follow `penroseTileScale` | Fixed, `penroseTileScale` has no effect |
| Subterranean gates | Up to 16 tiles between the two ends | Both ends in the same place, otherwise a portal |
| Roads | Random keeps only the roads needed to join towns | Every link has a road unless it is turned off |

- The 1.8 rules are ported from the VCMI source, in `src/rules18.js`. Only the first arrangement differs: it starts at random.
- The 1.7.5 rules are this tool's original approximation. They are not ported from the source and differ from the game.
- Neither set matches the game tile by tile. Towns, mines, treasure and paths inside the zones are placed in a simplified way.

Maps of 30 official templates (one each, without water), generated with the map editor of 1.8 development version `f6f3cd2`, compared with 8 sketches each. The numbers are averages:

| | Real maps | Sketch, 1.8 | Sketch, 1.7.5 |
| --- | --- | --- | --- |
| Error of zone areas against the 1.8 target | 1.4% | 0.9% | 22% |
| Linked zones on the same level that touch | 91% | 92% | 89% |
| Distance between the two closest starts, as part of the map width | 53% | 55% | 46% |
| Subterranean gates on two-level maps (9 templates) | 5.6 | 5.7 | 4.2 |
| Portals between levels on two-level maps (9 templates) | 0.2 | 0.3 | 3.8 |
| Links with a road | 9.3 | 9.5 | Not compared |

Water, terrain and the positions of towns, mines and treasure inside the zones were not compared.

`f6f3cd2` is 2 days older than `5f7a0bced`; the map generator is the same in both.

## Tests with 1.8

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

## Parameters the engine does not support

The editor offers controls for every template parameter. When VCMI does not use one, its name is yellow with a yellow warning sign, and hovering shows why. The value is still saved and exported.

| Parameter | Reason |
| --- | --- |
| `townDensity`, `castleDensity` | Not used when VCMI generates a map |
| `townTypesLikeZone`, `townTypesNotLikeZone`, `townTypesRelatedToZoneTerrain` | Not used when VCMI generates a map; use `townHints` |
| `visiblePositionX`, `visiblePositionY`, `visibleSize` | Only used on screen in the VCMI map editor |

## Parameters that need VCMI 1.8

These are missing in 1.7.5. Their names keep the normal colour and have an orange "1.8" mark.

| Parameter |
| --- |
| `monsterJoining`, `townsIgnoreGuards`, `penroseTileScale`, `oneWay` links |
| `customObjects` for the whole template (zones have it in 1.7.5) |
| In `customObjects`: `closeObjects`, `spellScrolls`, `pandoraBoxes`, `seerHuts`, and random dwellings, spell scrolls, Pandora box and seer hut contents in `requiredObjects` |
| In `settings`: `heroes.hireDefeated`, `heroes.maximalPrimarySkills`, `heroes.movementPointsAir`, `heroes.specialtySpellScaling`, `combat.luckyStrikeAffectsAllTargets`, `combat.surrenderCostDivisor`, `combat.maxRounds`, `creatures.stackExperienceLimit`, `creatures.stackExperiencePerBattle`, `creatures.stackExperienceAfterUpgrade`, `mapObjects.roadsAboveSpecialGround`, `pathfinder.blockDisembarkOnHole` |

Based on the source of VCMI development commit `5f7a0bced` and release 1.7.5. The item-by-item checklist for the next release is in [engine-support.md](engine-support.md) (Chinese), written by `scripts/check-support.js`.
