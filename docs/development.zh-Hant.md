# 開發說明

[回到 README](../README.zh-Hant.md)　[English](development.md)

需要 Node.js 20 以上，沒有其他相依套件。

```bash
npm run build
```

```bash
npm test
```

即時預覽：打開 `http://localhost:8123`，修改 `src/` 或 `templates/` 後會自動建置並更新頁面。

```bash
npm run dev
```

用同一個 Wi-Fi 的手機查看：打開 `http://<電腦的 IP>:8124`。同網路的其他裝置也打得開，只會看到編輯器這一頁。

```bash
npm run phone
```

想用更多官方模板測試，用 `VCMI_RMG` 指定資料夾：

```bash
VCMI_RMG=/path/to/vcmi/Mods/vcmi/Content/config/rmg/heroes3 npm test
```

| 路徑 | 用途 |
| --- | --- |
| `src/core.js` | 解析模板、模擬產生地圖 |
| `src/rules18.js` | VCMI 1.8 的區域排列、邊界和道路規則，移植自 VCMI 原始碼 |
| `src/export.js` | 讀取和產生 HotA `.h3t`、`rmg.txt` |
| `src/quick.js` | 快速建置：每種玩法的區域骨架和內容寫在 `THEMES`，新增玩法還要在 `src/shell.html` 的 `ORB` 加圖示 |
| `src/lang.js` | 介面語言 |
| `src/names.js` | 寶物、魔法、技能、生物、英雄、地圖物件、巢穴和遊戲設定的名稱 |
| `src/data.js` | 英雄、寶物、魔法、技能、生物、地圖物件清單和遊戲設定，由下面的程式產生 |
| `scripts/update-data.js` | 從 VCMI 原始碼更新 `src/data.js` |
| `src/shell.html` | 版面、繪圖與操作 |
| `src/icon.svg` | 頁籤和標題前的圖示，建置時放進頁面 |
| `src/objects.js` | 自訂物件的介面 |
| `templates/` | 內建模板，清單寫在 `scripts/build.js` 的 `PRESETS` |
| `index.html` | 線上版的入口，轉到 `dist/index.html` |
| `scripts/build.js` | 合併成單一檔案 `dist/index.html` |
| `scripts/dev.js` | 即時預覽 |
| `test/editor.test.js` | 測試模板解析、地圖模擬和建置結果 |
| `scripts/record.js`、`scripts/gif.js` | 用 Chrome 錄製 README 的動態圖：`node scripts/record.js` |
| `scripts/compare-formats.js` | 檢查 HD、HotA 模板的轉換 |
| `scripts/check-support.js` | 檢查哪些參數 VCMI 有支援 |
| `docs/testing.zh-Hant.md` | 遊戲裡的測試紀錄（中英文） |
| `docs/json-check.md` | 匯出 JSON 的比對結果 |
| `docs/format-comparison.md` | HD、HotA 模板的轉換比對，由 `scripts/compare-formats.js` 檢查 |
| `docs/engine-support.md` | 引擎不支援項目的對照表，由 `scripts/check-support.js` 產生 |

修改 `src/` 或 `templates/` 後要重新建置，並把 `dist/index.html` 一起提交。

## 新增介面語言

在 `src/lang.js` 和 `src/names.js` 各複製 `en` 區塊，改掉代碼和 `name`，翻譯內容後重新建置。

大括號（例如 `{zone}`）要原樣保留，文字不能含有角括號或雙引號。不符合時建置會停下來，並指出是哪一句。沒翻到的句子會顯示英文。

## 新增參數

模板裡有的參數，編輯器都會提供介面，引擎不支援的也一樣：

1. 先在 VCMI 原始碼確認產生地圖時有沒有使用這個參數，以及 1.7.5 有沒有。以 1.8 開發版為準。
2. 每個參數都要做介面。需要標示的，名稱用 `src/shell.html` 的 `flag()` 包起來：VCMI 不使用的傳 `'unused'`（黃色警告），1.8 才有的傳 `'newer'`（橘色「1.8」標示）。
3. 把參數加進 [parameters.zh-Hant.md](parameters.zh-Hant.md)（中英文）的表格和 `scripts/check-support.js` 的清單，再重新產生對照表。

`settings` 的標示由 `scripts/update-data.js` 自動產生。
