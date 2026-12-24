# VCMI versions and parameters

[Back to the README](../README.md) · [繁體中文](parameters.zh-Hant.md)

## VCMI version

Made for **VCMI 1.8**, which is in development (`39c550700`, 23 December 2026), and compatible with release 1.7.5.

- **Parameters** follow the template format of 1.8. Those missing in 1.7.5 have a "1.8" mark; see [Parameters that need VCMI 1.8](#parameters-that-need-vcmi-18).
- **Testing:** templates have been tried in the game with 1.7.5 and the 1.8 development version. See the [test record](testing.md).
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

`f6f3cd2` is 5 days older than `39c550700`; the map generator is the same in both.

## Parameters the engine does not support

The editor offers controls for every template parameter. When VCMI does not use one, its name is yellow with a yellow warning sign, and hovering shows why. The value is still saved and exported.

| Parameter | Reason |
| --- | --- |
| `townDensity`, `castleDensity` | Not used when VCMI generates a map. Written to `.h3t` and `rmg.txt` exports, where larger zones get more towns |
| `townTypesLikeZone`, `townTypesNotLikeZone`, `townTypesRelatedToZoneTerrain` | Not used when VCMI generates a map; use `townHints` |
| `visiblePositionX`, `visiblePositionY`, `visibleSize` | Position and scale of the zone card in the VCMI map editor. Not used when a map is generated. The VCMI map editor writes them; here they are shown only when the template has them, and cannot be changed |

## Parameters that need VCMI 1.8

These are missing in 1.7.5. Their names keep the normal colour and have an orange "1.8" mark.

| Parameter |
| --- |
| `monsterJoining`, `townsIgnoreGuards`, `penroseTileScale`, `oneWay` links |
| `customObjects` for the whole template (zones have it in 1.7.5) |
| In `customObjects`: `closeObjects`, `spellScrolls`, `pandoraBoxes`, `seerHuts`, and random dwellings, spell scrolls, Pandora box and seer hut contents in `requiredObjects` |
| In `settings`: `heroes.hireDefeated`, `heroes.maximalPrimarySkills`, `heroes.movementPointsAir`, `heroes.specialtySpellScaling`, `combat.luckyStrikeAffectsAllTargets`, `combat.surrenderCostDivisor`, `combat.surrenderCostIncludesWarMachines`, `combat.maxRounds`, `creatures.stackExperienceLimit`, `creatures.stackExperiencePerBattle`, `creatures.stackExperienceAfterUpgrade`, `mapObjects.roadsAboveSpecialGround`, `pathfinder.blockDisembarkOnHole` |

Based on the source of VCMI development commit `39c550700` and release 1.7.5. The item-by-item checklist for the next release is in [engine-support.md](engine-support.md) (Chinese), written by `scripts/check-support.js`.
