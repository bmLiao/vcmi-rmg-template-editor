# VCMI versions and parameters

[Back to the README](../README.md) · [繁體中文](parameters.zh-Hant.md)

## VCMI version

Based on release **1.7.5** and the 1.8.0 development version (`5f7a0bced`, 20 December 2026).

- **Parameters** follow the template format of these two versions. Those that 1.7.5 does not support yet have a yellow warning sign; see [Parameters the engine does not support](#parameters-the-engine-does-not-support).
- **The map sketch** is a simplified simulation and differs from the maps VCMI generates. The gap may grow if VCMI changes its generator.
- **For a newer version**, follow the steps in [engine-support.md](engine-support.md) (in Chinese).

## Parameters the engine does not support

The editor offers controls for every template parameter. When VCMI does not use one, its name is yellow with a yellow warning sign, and hovering shows why. The value is still saved and exported.

| Parameter | Reason |
| --- | --- |
| `townDensity`, `castleDensity` | Not used when VCMI generates a map |
| `townTypesLikeZone`, `townTypesNotLikeZone`, `townTypesRelatedToZoneTerrain` | Not used when VCMI generates a map; use `townHints` |
| `visiblePositionX`, `visiblePositionY`, `visibleSize` | Only used on screen in the VCMI map editor |
| `monsterJoining`, `townsIgnoreGuards`, `penroseTileScale`, `oneWay` links | Missing in VCMI 1.7.5 |
| `customObjects` for the whole template (zones have it in 1.7.5) | Missing in VCMI 1.7.5 |
| In `customObjects`: `closeObjects`, `spellScrolls`, `pandoraBoxes`, `seerHuts`, and random dwellings, spell scrolls, Pandora box and seer hut contents in `requiredObjects` | Missing in VCMI 1.7.5 |
| In `settings`: `heroes.hireDefeated`, `heroes.maximalPrimarySkills`, `heroes.movementPointsAir`, `heroes.specialtySpellScaling`, `combat.luckyStrikeAffectsAllTargets`, `combat.surrenderCostDivisor`, `combat.maxRounds`, `creatures.stackExperienceLimit`, `creatures.stackExperiencePerBattle`, `creatures.stackExperienceAfterUpgrade`, `mapObjects.roadsAboveSpecialGround`, `pathfinder.blockDisembarkOnHole` | Missing in VCMI 1.7.5 |

Based on the source of VCMI 1.7.5 and development commit `5f7a0bced`. The item-by-item checklist for the next release is in [engine-support.md](engine-support.md) (Chinese), written by `scripts/check-support.js`.
