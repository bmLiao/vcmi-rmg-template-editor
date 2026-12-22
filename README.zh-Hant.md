# 隨機地圖模板編輯器

[English](README.md)

`AI 協助開發` `VCMI 1.7.5` `GPL-2.0-or-later`

編輯隨機地圖模板的網頁工具，適用於英雄無敵 3 的開源引擎 [VCMI](https://vcmi.eu)。一邊調整參數，一邊就能在示意地圖上看到變化。整個工具只有一個 HTML 檔，打開就能用。

**[線上使用](https://bmliao.github.io/vcmi-rmg-template-editor/)**，不用下載或安裝。

[![編輯器畫面：左邊是示意地圖，右邊是區域參數](docs/images/editor-zh-Hant.png)](https://bmliao.github.io/vcmi-rmg-template-editor/)

這是參考 VCMI 製作的個人作品，希望讓編輯模板更直覺。程式碼、介面文字和文件都有使用 AI（Claude）協助完成。

> 目前只比對過匯出的檔案，還沒有在 VCMI、HotA 或 HD 版裡實測。比對方式和結果在 [docs/json-check.md](docs/json-check.md)。

## 對應的 VCMI 版本

以正式版 **1.7.5** 和開發中的 1.8.0（`5f7a0bced`，2026 年 12 月 20 日）為基準。

- **參數：** 依這兩個版本的模板格式製作。1.7.5 還不支援的參數會標黃色驚嘆號，看[引擎不支援的參數](#引擎不支援的參數版本差異)。
- **示意地圖：** 是簡化模擬，與實際產生的地圖不同。VCMI 之後如果改了產生地圖的方式，差距可能變大。
- **更新版本：** 比對步驟在 [docs/engine-support.md](docs/engine-support.md)。

## 快速開始

1. 打開[線上版](https://bmliao.github.io/vcmi-rmg-template-editor/)，建議用電腦版 Chrome 或 Edge。想離線使用，就下載 `dist/index.html`，直接用瀏覽器打開。
2. 第一次打開會依系統語言顯示繁體或簡體中文，其他系統一律用英文。要更換請到「全局」→「基本」最上面的「語言」，之後會記住。另外也有俄文。
3. 第一次打開會問要不要讀取電腦上的模板。先試用就選「先用內建模板」。
4. 從左上的「模板」選一個模板，按左下角的骰子看不同的隨機結果。
5. 點地圖上的區域，在右邊修改參數，地圖會立刻更新。
6. 到「全局」→「基本」按「儲存」。

要在遊戲裡使用，看[放進 VCMI](#放進-vcmi)。

## 使用說明

### 畫面

| 位置 | 用途 |
| --- | --- |
| 左上選單 | 選模板、地圖大小、水域和怪物強度。後三項預設「隨機」，每次按骰子從模板允許的範圍重抽；選了固定值就照那個值產生 |
| 小地圖 | 滑入看區域或守衛的資訊，點區域開始編輯。右上角切換地表和地下，左下角是骰子，右下角縮放，放大後可以拖曳 |
| 小地圖下方按鈕 | 顯示或隱藏編號、守衛、礦、寶物 |
| 起始區寶物評估 | 比較各玩家起始區的寶物價值。數字隨地圖動態更新，不會寫進模板。玩家多時往下捲 |
| 右邊 | 全局、區域、路線三個頁籤 |

### 頁籤

| 頁籤 | 內容 |
| --- | --- |
| 全局 → 基本 | 語言、資料夾、儲存、匯入匯出、模板名稱、地圖大小、玩家數、水域 |
| 全局 → 禁用 | 不出現的英雄、寶物、魔法、技能 |
| 全局 → 其他 | 遊戲設定，例如英雄上限和戰鬥規則 |
| 全局 → 自訂 | 套用到所有區域的物件設定 |
| 區域 → 基本 | 用途、大小、玩家、怪物、地形 |
| 區域 → 城鎮 | 城鎮數量和種族 |
| 區域 → 資源 | 礦和寶物 |
| 區域 → 自訂 | 只套用到這個區域的物件設定 |
| 路線 | 區域之間的通道、守衛強度、道路 |

- 「自訂」裡再分成禁用與允許、頻率與價值、必定出現等頁籤，數字是已設定的項目數。
- 禁用清單一次顯示一個分類。選「已設定」只看改過的項目，搜尋會找全部分類。
- 黃色名稱加驚嘆號代表引擎不支援，看[引擎不支援的參數](#引擎不支援的參數版本差異)。

### 儲存與檔案按鈕

都在「全局」→「基本」，滑鼠移上去會顯示說明。

| 按鈕 | 作用 |
| --- | --- |
| 儲存 | 覆蓋目前的模板，存到哪裡看下表 |
| 復原 | 取消上一步的參數修改，可以連續按，不影響骰子 |
| 複製 | 複製到「我的模板」，原本的不變 |
| 放棄修改 | 回到上次儲存的內容 |
| 還原成原本的 | 丟掉存在瀏覽器裡的修改，回到原始內容 |
| 刪除模板 | 從「我的模板」刪除，無法復原 |
| 匯入檔案 | 打開電腦裡的 `.json`，按「儲存」後才會留在清單裡 |
| 匯出檔案 | 下載目前內容（包含未儲存的修改），可選 VCMI `.json`、HotA `.h3t` 或 HD 版 `rmg.txt` |
| 存到 VCMI | 存成獨立模組，放進你選的資料夾 |
| 清除暫存 | 清掉瀏覽器裡的所有資料，包括「我的模板」和語言，不會動到資料夾裡的檔案 |

| 模板來源 | 按「儲存」後存到哪裡 |
| --- | --- |
| 從資料夾讀到，且能寫入 | 直接覆寫原本的檔案 |
| 從資料夾讀到，但不能寫入 | 只存在瀏覽器，選單標示「已修改」 |
| 內建模板 | 只存在瀏覽器，選單標示「已修改」 |
| 我的模板、新的模板 | 瀏覽器裡的「我的模板」 |

- 內建和資料夾的模板，第一次儲存前會問要不要備份，每個模板問一次。寫入檔案時，備份是同一個位置的 `.bak`，已有的備份不會被蓋掉；其他情況會下載成檔案。
- 覆寫檔案時，檔案裡的註解不會保留。
- 寫入資料夾需要用電腦版 Chrome 或 Edge。

### 讀取電腦上的模板

到「全局」→「基本」按「選擇資料夾」。可以選直接放模板 JSON 的資料夾、單一模組的資料夾，或下表的 `Mods`。

| 系統 | VCMI 自帶的模板 | 自己安裝的模板模組 |
| --- | --- | --- |
| Windows | `C:\Program Files\VCMI\Mods` | `文件\My Games\vcmi\Mods` |
| macOS | `/Applications/VCMI.app/Contents/Resources/Data/Mods` | `~/Library/Application Support/vcmi/Mods` |
| Linux | 依發行版而定，例如 `/usr/share/games/vcmi/Mods` | `~/.local/share/vcmi/Mods` |

- 沒有安裝 VCMI 時，可以選 VCMI 原始碼專案裡的 `Mods`。
- 瀏覽器可能擋下系統資料夾，例如 `Program Files` 和 `~/Library`。取消後按「換一種方式選」就能讀取，但不能寫入。
- 清單只顯示最後一次選的資料夾和「我的模板」。沒有模板時清單會清空；要換回來，按「變更資料夾」→「改用內建模板」。
- 不會往更深的子資料夾找。模組只讀 `mod.json` 有列出的模板，不看是否啟用；模組裡的子模組要另外選，打包成 `Content.zip` 的讀不到。
- 同名的模板會在後面註明來源。
- 選到完全空的資料夾時，有些瀏覽器不會回報，要再按「清空清單」。
- 檔案只在瀏覽器裡讀取，不會上傳。手機和平板不支援讀取資料夾。

### 哪些資料會保留

| 內容 | 重新整理 | 關閉分頁 |
| --- | --- | --- |
| 從資料夾讀到的模板 | 保留 | 清掉，下次重新讀取 |
| 資料夾、語言 | 保留 | 保留 |
| 我的模板、存在瀏覽器裡的修改 | 保留 | 保留 |
| 未儲存的修改 | 保留 | 保留，關閉前瀏覽器會警告 |

- 下次打開時，電腦版 Chrome 或 Edge 會再讀同一個資料夾，需要允許時按「重新讀取」。其他情況要再選一次。
- 按「變更資料夾」重新讀取或換資料夾時，只存在瀏覽器裡的修改會移到「我的模板」。
- 線上版和下載的檔案各自保存，換瀏覽器或電腦也不會帶過去，清除瀏覽資料也會一併刪除。重要的模板請匯出備份。

### 地圖標示

| 標示 | 意思 |
| --- | --- |
| 深藍圓底數字 | 區域編號，黃底是正在編輯的區域 |
| 淺紅色數字 | 守衛強度，例如 7k 是 7,000 |
| 紅色三角形 | 有守衛的陸路通道 |
| 橙色圓形 | 地下通道 |
| 藍色圓形 | 海路 |
| 紫色圓形 | 傳送門 |
| 白色短線 | 沒有守衛的寬通道 |
| 菱形 | 礦，顏色代表資源種類 |
| 小圓點 | 寶物，白、橙、黃依序越值錢；大地圖只畫出一部分 |

## 放進 VCMI

以下步驟依 VCMI 的模組格式整理，還沒有在遊戲裡實測。使用前請先備份自己的模板。

用電腦版 Chrome 或 Edge 時：

1. 到「全局」→「基本」按「存到 VCMI」，選 VCMI 的 `Mods` 資料夾。
2. 模板會存進獨立的模組 `rmg-editor-templates/`，不會改到遊戲或其他模組的檔案。同名的模板會覆蓋前一次存的。
3. 到 VCMI 啟動器啟用這個模組。

如果選的不是 `Mods`，要自己把 `rmg-editor-templates/` 移進 VCMI 的 `Mods`。

不能寫入資料夾時，改按「匯出檔案」，在 `Mods` 裡建立：

```text
Mods/
  my-templates/
    mod.json
    Content/
      config/
        myTemplate.json   ← 匯出的檔案
```

`mod.json` 的內容：

```json
{
	"name" : "My templates",
	"description" : "Random map templates",
	"version" : "1.0.0",
	"author" : "Your name",
	"contact" : "",
	"modType" : "Templates",
	"templates" : [ "config/myTemplate.json" ]
}
```

再到 VCMI 啟動器啟用這個 mod。

## 放進 HotA 或 HD 版（測試中）

「匯出檔案」也能產生原版遊戲用的表格格式。兩種都還沒有在遊戲裡實測，有試過的話歡迎回報結果。

| | `rmg.txt` | `.h3t` |
|---|---|---|
| 適用遊戲 | 死亡陰影或完整版，搭配 HD 版 | 深淵號角（HotA），有沒有搭配 HD 版都可以 |
| 格式 | 原版，85 欄 | HotA 1.7，138 欄 |
| 放置位置（遊戲資料夾內） | `_HD3_Data/Templates/模板名稱/rmg.txt` | `HotA_RMGTemplates/模板名稱/模板名稱.h3t` |

依遊戲選擇：有裝 HotA 就用 `.h3t`，同時使用 HD 版也一樣。

### 支援範圍

| 設定 | `rmg.txt` | `.h3t` |
|---|---|---|
| 玩家數、區域類型與大小、城鎮、礦、地形、最多 3 級寶物 | 有 | 有 |
| 怪物強度與種類、路線守衛、敞開的路線 | 有 | 有 |
| 最大地圖 | XL 加地下 | G 加地下 |
| 模板說明 | 沒有 | 有 |
| 英雄、寶物、魔法、技能的禁用與允許 | 沒有 | 有 |
| 怪物加入 | 沒有 | 有，比例只能是 25、50、75、100，自訂態度會改成最接近的等級 |
| 指定區域在地表或地下 | 沒有 | 有 |
| 路線的道路、傳送門、只拉近的路線 | 沒有 | 有 |
| 海灣、工廠 | 沒有 | 有，只在明確指定的區域啟用 |
| 戰鬥回合上限 | 沒有 | 有 |
| 其他遊戲設定 | 沒有 | 沒有 |
| 自訂物件、模組內容 | 沒有 | 沒有 |
| 封閉區 | 改成寶藏區 | 改成寶藏區 |
| 單向傳送門 | 改成一般路線 | 改成雙向傳送門 |
| 互相推開的路線、城鎮提示、區域排列和城鎮無守衛的選項 | 沒有 | 沒有 |
| 允許的水域類型 | 沒有，請在遊戲裡選水域 | 沒有，請在遊戲裡選水域 |
| 中文等非拉丁字母的名稱和說明 | 沒有 | 沒有 |

- 匯出前會列出目前模板有哪些設定，是所選格式帶不過去的。
- `.h3t` 四種加入比例的順序是推測的。其他 HotA 版本能不能讀 1.7 格式，也還沒有確認。
- VCMI 的模板本來就少了原版的部分數值，例如礦場密度，所以匯出後不會和原版檔案完全相同。
- 轉換別人做的模板後，公開前請先問過原作者。

本工具是非官方作品，與 HotA、HD 版團隊無關。

## 開發

需要 Node.js 20 以上，沒有其他相依套件。

```bash
npm run build
```

```bash
npm test
```

想用更多官方模板測試，用 `VCMI_RMG` 指定資料夾：

```bash
VCMI_RMG=/path/to/vcmi/Mods/vcmi/Content/config/rmg/heroes3 npm test
```

| 路徑 | 用途 |
| --- | --- |
| `src/core.js` | 解析模板、模擬產生地圖 |
| `src/export.js` | 產生 HotA `.h3t` 和 `rmg.txt` |
| `src/lang.js` | 介面語言 |
| `src/names.js` | 寶物、魔法、技能、生物、英雄、地圖物件、巢穴和遊戲設定的名稱 |
| `src/data.js` | 英雄、寶物、魔法、技能、生物、地圖物件清單和遊戲設定，由下面的程式產生 |
| `scripts/update-data.js` | 從 VCMI 原始碼更新 `src/data.js` |
| `src/shell.html` | 版面、繪圖與操作 |
| `src/objects.js` | 自訂物件的介面 |
| `templates/` | 內建模板，清單寫在 `scripts/build.js` 的 `PRESETS` |
| `index.html` | 線上版的入口，轉到 `dist/index.html` |
| `scripts/build.js` | 合併成單一檔案 `dist/index.html` |
| `test/editor.test.js` | 測試模板解析、地圖模擬和建置結果 |
| `docs/json-check.md` | 匯出 JSON 的比對結果 |
| `docs/engine-support.md` | 引擎不支援項目的對照表，由 `scripts/check-support.js` 產生 |

修改 `src/` 或 `templates/` 後要重新建置，並把 `dist/index.html` 一起提交。

### 新增介面語言

在 `src/lang.js` 和 `src/names.js` 各複製 `en` 區塊，改掉代碼和 `name`，翻譯內容後重新建置。

大括號（例如 `{zone}`）要原樣保留，文字不能含有角括號或雙引號。不符合時建置會停下來，並指出是哪一句。沒翻到的句子會顯示英文。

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

以上依據 VCMI 1.7.5 和開發版 `5f7a0bced` 的原始碼。逐項對照和新版本發布後的處理步驟在 [docs/engine-support.md](docs/engine-support.md)，由 `scripts/check-support.js` 產生。

之後新增參數時也照同樣方式處理：

1. 先在 VCMI 原始碼確認產生地圖時有沒有使用這個參數，以及 1.7.5 有沒有。
2. 不支援的參數照樣做介面，名稱用 `src/shell.html` 的 `flag()` 包起來：不使用的傳 `'unused'`，版本太舊的傳 `'newer'`。
3. 把參數加進上面的表格和 `scripts/check-support.js` 的清單，再重新產生對照表。

`settings` 的標示由 `scripts/update-data.js` 自動產生。

## 限制

- 預覽是簡化模擬。地形、位置和物件數量與 VCMI 實際產生的地圖不同。
- `.h3t` 和 `rmg.txt` 只和現有檔案比對過格式：表頭和欄位一致，但還沒有在遊戲裡載入過。
- VCMI 部分只驗證過 JSON：匯入再匯出的內容相同，也符合 VCMI 的格式定義，例外列在 [docs/json-check.md](docs/json-check.md)。能不能在 VCMI 載入、產生的地圖是否符合預期，都還沒有實測。
- 自訂物件不會畫在示意地圖上，「必定出現」的物件會列在區域的滑入資訊。
- 潘朵拉的寶盒和預言家的小屋的 `rewardable` 進階格式，以及舊版清單格式的 `bannedObjects`，只能在「自訂」的 JSON 頁籤編輯。
- 物件清單在建置時寫進網頁，不會讀取遊戲檔案。模組的物件不在清單裡，要自行輸入 ID。
- 繁體名稱取自 [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation)，簡體名稱取自 [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation)，俄文名稱取自 [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus)。其他版本或翻譯模組的譯名可能不同。同名的項目另加括號區分，例如「獨角獸沼地（大）」。遊戲設定的說明和各種寶屋沒有對應的譯名，是自行翻譯。
- 怪物只能限制種族，不能指定單一生物，這是 VCMI 模板格式的限制。
- 俄文介面由 AI 翻譯，語言選單裡標有「(AI)」，主要用詞參考 VCMI 官方地圖編輯器的俄文版，尚未經母語者校對。
- 匯入時，檔案裡的註解不會保留。
- 字型從 Google Fonts 載入，離線時改用系統字型。

## 致謝

感謝 [vcmi/vcmi](https://github.com/vcmi/vcmi) 專案和所有貢獻者。這個工具的模板格式、內建模板和遊戲資料清單都來自這個專案，示意地圖也參考了它產生地圖的方式。

中文名稱來自 [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation)（繁體）和 [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation)（簡體），俄文名稱來自 [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus)，感謝翻譯的貢獻者。這三個專案沒有標示授權。

## 授權

GPL-2.0-or-later，全文見 [LICENSE](LICENSE)。

`templates/` 裡的 5 個模板取自 [VCMI](https://github.com/vcmi/vcmi) 的 `Mods/vcmi/Content/config/rmg/`，內容未修改，著作權屬於 VCMI 的貢獻者。

工具不含遊戲的圖片、音樂或程式。遊戲名稱和譯名的權利屬於原權利人，不在 GPL 授權範圍內。
