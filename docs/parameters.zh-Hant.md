# 支援的 VCMI 版本與參數

[回到 README](../README.zh-Hant.md)　[English](parameters.md)

## 對應的 VCMI 版本

以正式版 **1.7.5** 和開發中的 1.8.0（`5f7a0bced`，2026 年 12 月 20 日）為基準。

- **參數：** 依這兩個版本的模板格式製作。1.7.5 還不支援的參數會標黃色驚嘆號，看[引擎不支援的參數](#引擎不支援的參數版本差異)。
- **示意地圖：** 是簡化模擬，與實際產生的地圖不同。VCMI 之後如果改了產生地圖的方式，差距可能變大。
- **更新版本：** 比對步驟在 [engine-support.md](engine-support.md)。

## 引擎不支援的參數（版本差異）

模板裡有的參數，編輯器都會提供介面。如果 VCMI 不會使用，參數名稱會變成黃色，旁邊加上黃色驚嘆號，滑入會顯示「引擎不支援」和原因。設定的值照常儲存和匯出。

| 參數 | 原因 |
| --- | --- |
| `townDensity`、`castleDensity` | VCMI 產生地圖時不使用 |
| `townTypesLikeZone`、`townTypesNotLikeZone`、`townTypesRelatedToZoneTerrain` | VCMI 產生地圖時不使用，請改用 `townHints` |
| `visiblePositionX`、`visiblePositionY`、`visibleSize` | 只用於 VCMI 地圖編輯器的畫面 |
| `monsterJoining`、`townsIgnoreGuards`、`penroseTileScale`、`oneWay` 路線 | VCMI 1.7.5 沒有，需要更新的版本 |
| 整個模板的 `customObjects`（區域的 1.7.5 就有） | VCMI 1.7.5 沒有，需要更新的版本 |
| `customObjects` 裡的 `closeObjects`、`spellScrolls`、`pandoraBoxes`、`seerHuts`，以及 `requiredObjects` 裡的隨機巢穴、法術卷軸、潘朵拉的寶盒、預言家的小屋內容 | VCMI 1.7.5 沒有，需要更新的版本 |
| `settings` 裡的 `heroes.hireDefeated`、`heroes.maximalPrimarySkills`、`heroes.movementPointsAir`、`heroes.specialtySpellScaling`、`combat.luckyStrikeAffectsAllTargets`、`combat.surrenderCostDivisor`、`combat.maxRounds`、`creatures.stackExperienceLimit`、`creatures.stackExperiencePerBattle`、`creatures.stackExperienceAfterUpgrade`、`mapObjects.roadsAboveSpecialGround`、`pathfinder.blockDisembarkOnHole` | VCMI 1.7.5 沒有，需要更新的版本 |

以上依據 VCMI 1.7.5 和開發版 `5f7a0bced` 的原始碼。逐項對照和新版本發布後的處理步驟在 [engine-support.md](engine-support.md)，由 `scripts/check-support.js` 產生。
