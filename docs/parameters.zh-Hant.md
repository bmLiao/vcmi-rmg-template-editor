# 支援的 VCMI 版本與參數

[回到 README](../README.zh-Hant.md)　[English](parameters.md)

## 對應的 VCMI 版本

以開發中的 **VCMI 1.8**（`39c550700`，2026 年 12 月 23 日）為主，也相容正式版 1.7.5。

- **參數：** 依 1.8 的模板格式製作。1.7.5 沒有的參數，名稱旁會標「1.8」，看[需要 VCMI 1.8 的參數](#需要-vcmi-18-的參數)。
- **測試：** 1.7.5 和 1.8 開發版都有進遊戲測過，看[測試紀錄](testing.zh-Hant.md)。
- **開發版會變：** 1.8 正式推出前，參數和規則都可能調整。
- **更新版本：** 比對步驟在 [engine-support.md](engine-support.md)。

## 預覽地圖的規則

標題列右邊的選單可以切換地圖規則（`1.8` 或 `1.7.5`），只影響預覽地圖和寶物估算，不會改到模板。

| 項目 | 1.8（預設） | 1.7.5 |
| --- | --- | --- |
| 區域面積 | 和「大小」成正比 | 和「大小」的平方成正比 |
| 區域位置 | 試 8 種排法，選傳送門最少的；起始區盡量分開 | 讓相連的區域靠近，沒有另外拉開起始區 |
| 區域邊界 | 依 `penroseTileScale` 變化 | 固定，不受 `penroseTileScale` 影響 |
| 地下通道 | 兩端相距 16 格內就能連通 | 兩端要在同一個位置，否則改用傳送門 |
| 道路 | 「隨機」只留下連接城鎮所需的道路 | 沒有關閉的路線都畫出道路 |

- 1.8 的規則移植自 VCMI 原始碼，寫在 `src/rules18.js`。起始排列改成隨機開始，其餘步驟相同。
- 1.7.5 的規則是這個工具原本的簡化畫法，不是照原始碼移植，和遊戲有出入。
- 兩種規則都不會和遊戲逐格相同。區域裡的城鎮、礦、寶物和路徑，都是簡化擺放。

用 1.8 開發版 `f6f3cd2` 的地圖編輯器產生 30 個官方模板的地圖（每個 1 張，沒有水域），再和預覽地圖（每個 8 張）比較。數字是平均：

| 項目 | 實際地圖 | 預覽地圖 1.8 | 預覽地圖 1.7.5 |
| --- | --- | --- | --- |
| 區域面積和 1.8 目標的誤差 | 1.4% | 0.9% | 22% |
| 同一層相連的區域，有相鄰的比例 | 91% | 92% | 89% |
| 最近的兩個起始區距離（地圖邊長的比例） | 53% | 55% | 46% |
| 雙層地圖的地下通道（9 個模板） | 5.6 個 | 5.7 個 | 4.2 個 |
| 雙層地圖的跨層傳送門（9 個模板） | 0.2 個 | 0.3 個 | 3.8 個 |
| 有道路的路線 | 9.3 條 | 9.5 條 | 沒有比對 |

水域、地形，以及區域裡的城鎮、礦和寶物位置沒有比對。

`f6f3cd2` 比 `39c550700` 早 5 天，兩者的地圖產生程式相同。

## 引擎不支援的參數（版本差異）

模板裡有的參數，編輯器都會提供介面。如果 VCMI 不會使用，參數名稱會變成黃色，旁邊加上黃色驚嘆號，滑入會顯示原因。設定的值照常儲存和匯出。

| 參數 | 原因 |
| --- | --- |
| `townDensity`、`castleDensity` | VCMI 產生地圖時不使用。匯出 `.h3t` 和 `rmg.txt` 時會寫入，區域越大城鎮越多 |
| `townTypesLikeZone`、`townTypesNotLikeZone`、`townTypesRelatedToZoneTerrain` | VCMI 產生地圖時不使用，請改用 `townHints` |
| `visiblePositionX`、`visiblePositionY`、`visibleSize` | 區域方塊在 VCMI 地圖編輯器裡的座標和縮放，產生地圖時不使用。由 VCMI 地圖編輯器寫入，這裡有值才顯示，不能修改 |

## 需要 VCMI 1.8 的參數

這些參數 1.7.5 沒有。名稱維持一般顏色，旁邊有橘色的「1.8」。

| 參數 |
| --- |
| `monsterJoining`、`townsIgnoreGuards`、`penroseTileScale`、`oneWay` 路線 |
| 整個模板的 `customObjects`（區域的 1.7.5 就有） |
| `customObjects` 裡的 `closeObjects`、`spellScrolls`、`pandoraBoxes`、`seerHuts`，以及 `requiredObjects` 裡的隨機巢穴、法術卷軸、潘朵拉的寶盒、預言家的小屋內容 |
| `settings` 裡的 `heroes.hireDefeated`、`heroes.maximalPrimarySkills`、`heroes.movementPointsAir`、`heroes.specialtySpellScaling`、`combat.luckyStrikeAffectsAllTargets`、`combat.surrenderCostDivisor`、`combat.surrenderCostIncludesWarMachines`、`combat.maxRounds`、`creatures.stackExperienceLimit`、`creatures.stackExperiencePerBattle`、`creatures.stackExperienceAfterUpgrade`、`mapObjects.roadsAboveSpecialGround`、`pathfinder.blockDisembarkOnHole` |

以上依據 VCMI 開發版 `39c550700` 和 1.7.5 的原始碼。逐項對照和新版本發布後的處理步驟在 [engine-support.md](engine-support.md)，由 `scripts/check-support.js` 產生。
