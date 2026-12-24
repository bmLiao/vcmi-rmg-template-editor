# 引擎不支援項目對照表

由 `scripts/check-support.js` 產生，請勿手動修改。

關鍵字：更新版本差異、版本差異、版本比對、新版本對照、驚嘆號、引擎不支援、VCMI 更新、1.8.0

- 正式版：VCMI 1.7.5
- 開發版：`39c550700`（2026-12-23）
- 正式版已經有、可以拿掉標記的：0 項
- 正式版已經開始使用、需要確認的：0 項

編輯器以開發版為準。正式版沒有的參數標「1.8」，VCMI 不使用的參數標黃色驚嘆號。

## 新版本發布後

1. 更新 VCMI 專案並取得新版本的標籤。
2. 重新產生這份表，`<新版本>` 換成標籤，例如 `1.8.0`：

   ```bash
   node scripts/check-support.js <VCMI 專案資料夾> <新版本>
   ```

3. 看「處理」欄。寫著「拿掉標記」的項目，到 `src/shell.html` 或 `src/objects.js` 移除對應的 `flag('newer', …)`。`settings` 的項目改用 `node scripts/update-data.js <VCMI 專案資料夾> <新版本>` 更新。
4. 比對 VCMI 的 `lib/rmg/` 和 `config/randomMap.json` 從 `39c550700` 之後的修改，區域排列、邊界或道路有變就更新 `src/rules18.js`。
5. 把 `src/lang.js` 的 `flag.newer`、`docs/parameters.md`、`docs/parameters.zh-Hant.md` 和 `src/shell.html` 裡 `flag()` 的版本號改成新版本，再執行 `npm run build` 和 `npm test`。

這份表只檢查原始碼裡有沒有讀取這些參數，不代表已經在遊戲裡測過。拿掉標記的項目如果從程式移除，也要從 `scripts/check-support.js` 的清單移除。

## 正式版沒有的參數（27 項）

| 參數 | 編輯器裡的位置 | 1.7.5 | 開發版 | 處理 | VCMI 檔案 |
| --- | --- | --- | --- | --- | --- |
| 區域的 `monsterJoining` | 區域 → 怪物 → 怪物加入 | 沒有 | 有 | 保留 | `lib/rmg/CRmgTemplate.cpp` |
| 整個模板的 `monsterJoining` | 全局 → 基本 → 怪物加入 | 沒有 | 有 | 保留 | `lib/rmg/CRmgTemplate.cpp` |
| 區域的 `townsIgnoreGuards` | 區域 → 城鎮 → 城鎮擺放 | 沒有 | 有 | 保留 | `lib/rmg/CRmgTemplate.cpp` |
| 整個模板的 `townsIgnoreGuards` | 全局 → 基本 → 城鎮擺放 | 沒有 | 有 | 保留 | `lib/rmg/CRmgTemplate.cpp` |
| `penroseTileScale` | 全局 → 基本 → 區域邊界 | 沒有 | 有 | 保留 | `lib/rmg/CRmgTemplate.cpp` |
| `oneWay` 路線 | 路線 → 路線類型 | 沒有 | 有 | 保留 | `lib/rmg/CRmgTemplate.cpp` |
| 整個模板的 `customObjects` | 全局 → 物件 | 沒有 | 有 | 保留 | `lib/rmg/CRmgTemplate.cpp` |
| `customObjects.closeObjects` | 區域、全局 → 物件 → 必定出現、寶盒、小屋 | 沒有 | 有 | 保留 | `lib/rmg/ObjectConfig.cpp` |
| `customObjects.spellScrolls` | 區域、全局 → 物件 → 指定法術卷軸 | 沒有 | 有 | 保留 | `lib/rmg/ObjectConfig.cpp` |
| `customObjects.pandoraBoxes` | 區域、全局 → 物件 → 潘朵拉的寶盒 | 沒有 | 有 | 保留 | `lib/rmg/ObjectConfig.cpp` |
| `customObjects.seerHuts` | 區域、全局 → 物件 → 預言家的小屋 | 沒有 | 有 | 保留 | `lib/rmg/ObjectConfig.cpp` |
| `requiredObjects` 的隨機巢穴 | 區域、全局 → 物件 → 必定出現 | 沒有 | 有 | 保留 | `lib/rmg/ObjectConfig.cpp` |
| `requiredObjects` 的法術卷軸 | 區域、全局 → 物件 → 必定出現 | 沒有 | 有 | 保留 | `lib/rmg/ObjectConfig.cpp` |
| `requiredObjects` 的潘朵拉的寶盒、預言家的小屋內容 | 區域、全局 → 物件 → 必定出現 | 沒有 | 有 | 保留 | `lib/rmg/ObjectConfig.cpp` |
| `settings.heroes.hireDefeated` | 全局 → 其他 → 英雄 → 戰敗英雄會回到酒館 | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.heroes.maximalPrimarySkills` | 全局 → 其他 → 英雄 → 主屬性上限（攻、防、力、知） | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.heroes.movementPointsAir` | 全局 → 其他 → 英雄 → 空中每日移動力（依最慢生物速度） | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.heroes.specialtySpellScaling` | 全局 → 其他 → 英雄 → 魔法專長每階成長 % | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.combat.luckyStrikeAffectsAllTargets` | 全局 → 其他 → 戰鬥 → 幸運一擊影響所有目標 | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.combat.surrenderCostDivisor` | 全局 → 其他 → 戰鬥 → 投降費用除數 | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.combat.surrenderCostIncludesWarMachines` | 全局 → 其他 → 戰鬥 → 投降費用計入戰爭機器 | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.combat.maxRounds` | 全局 → 其他 → 戰鬥 → 回合上限（0 為不限） | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.creatures.stackExperienceLimit` | 全局 → 其他 → 生物 → 部隊經驗上限（依生物等級） | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.creatures.stackExperiencePerBattle` | 全局 → 其他 → 生物 → 單場戰鬥經驗上限 %（依生物等級） | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.creatures.stackExperienceAfterUpgrade` | 全局 → 其他 → 生物 → 升級後保留經驗 % | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.mapObjects.roadsAboveSpecialGround` | 全局 → 其他 → 地圖物件 → 道路畫在特殊地形上方 | 沒有 | 有 | 保留 | `config/gameConfig.json` |
| `settings.pathfinder.blockDisembarkOnHole` | 全局 → 其他 → 自動尋路 → 不能在挖過的洞上岸 | 沒有 | 有 | 保留 | `config/gameConfig.json` |

## VCMI 產生地圖時不使用（7 項）

| 參數 | 編輯器裡的位置 | 1.7.5 | 開發版 | 處理 |
| --- | --- | --- | --- | --- |
| `townDensity` | 區域 → 城鎮 → 城鎮密度 | 不使用 | 不使用 | 保留 |
| `castleDensity` | 區域 → 城鎮 → 城鎮密度 | 不使用 | 不使用 | 保留 |
| `townTypesLikeZone` | 區域 → 城鎮 → 沒有作用的城鎮欄位 | 不使用 | 不使用 | 保留 |
| `townTypesNotLikeZone` | 區域 → 城鎮 → 沒有作用的城鎮欄位 | 不使用 | 不使用 | 保留 |
| `townTypesRelatedToZoneTerrain` | 區域 → 城鎮 → 沒有作用的城鎮欄位 | 不使用 | 不使用 | 保留 |
| `visiblePositionX`、`visiblePositionY` | 區域 → 基本 → VCMI 地圖編輯器（有值才顯示） | 不使用 | 不使用 | 保留，唯讀 |
| `visibleSize` | 區域 → 基本 → VCMI 地圖編輯器（有值才顯示） | 不使用 | 不使用 | 保留，唯讀 |
