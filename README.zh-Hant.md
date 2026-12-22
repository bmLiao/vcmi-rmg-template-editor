# 隨機地圖模板編輯器

[English](README.md)

`AI 協助開發` `VCMI 1.8 開發版` `GPL-2.0-or-later`

在瀏覽器裡編輯《英雄無敵 3》隨機地圖模板的工具，主要給開源引擎 [VCMI](https://vcmi.eu) 使用，也能讀取和匯出 HotA、HD 版的模板。

**[線上使用](https://bmliao.github.io/vcmi-rmg-template-editor/)**，不用下載或安裝。

[![編輯器畫面（英文介面）：滑鼠停在示意地圖的區域上，顯示地形、怪物、城鎮、礦和寶物，右邊是這個區域的參數](docs/images/editor-en.png)](https://bmliao.github.io/vcmi-rmg-template-editor/)

## 什麼是模板？

模板就是隨機地圖的設計圖。它決定地圖分成幾個區域、玩家從哪裡開始、區域之間怎麼相通，以及路上的守衛有多強、寶物有多少。遊戲再照著模板，每次產生不同的地圖。

模板平常要直接改文字檔或表格。這個工具把它變成看得到的地圖：改一個設定，示意地圖就跟著變。

## 可以做什麼

- **邊改邊看：** 點地圖上的區域就能修改，按骰子可以看不同的隨機結果，傳送門、地下通道和守衛也會標出來。右上方可以選 VCMI 1.8 或 1.7.5 的地圖規則。
- **調整內容：** 地圖大小、玩家數、城鎮、怪物、礦、寶物、路線和守衛，也能禁用英雄、寶物、魔法和技能。
- **比較公平性：** 列出每位玩家起始區的寶物價值。
- **讀取你電腦上的模板：** 選 VCMI 的 `Mods` 資料夾，或 HotA、HD 版的遊戲資料夾，就會列出裡面的模板。
- **轉換格式：** HotA 的 `.h3t` 和 HD 版的 `rmg.txt` 可以轉成 VCMI 格式，也可以反過來匯出。轉不過去的設定會提醒你，檔案寫錯也會指出位置。
- **換語言：** 繁體中文、簡體中文、英文和俄文。第一次打開線上版會依瀏覽器語言（通常和系統相同）自動選繁體、簡體中文或英文；自己換過之後，就照存在瀏覽器裡的選擇，不再自動判斷。

檔案只在你的瀏覽器裡處理，不會上傳。

## 快速開始

1. 打開[線上版](https://bmliao.github.io/vcmi-rmg-template-editor/)，建議用電腦版 Chrome 或 Edge。
2. 第一次會問要不要讀取電腦上的模板，想先試用就選「先用內建模板」。
3. 從左上角選一個模板，點地圖上的區域，在右邊修改。
4. 到「全局」→「基本」按「儲存」。
5. 想在遊戲裡玩，按「存到 VCMI」，再到 VCMI 啟動器啟用。要指定用哪個模板，還要安裝官方模組「VCMI extras」。詳細步驟看[放進 VCMI](docs/guide.zh-Hant.md#放進-vcmi)。

想離線使用，下載 `dist/index.html`，用瀏覽器打開就可以。

## 使用前要知道

- 示意地圖是簡化模擬，和遊戲實際產生的地圖不會一樣。
- 工具以 VCMI 1.8 為主，但 1.8 還在開發，之後可能會變。1.8 開發版實際開局的測試只用過 1 個模板。
- 只有少數模板在遊戲或地圖編輯器裡試過，修改前請先備份自己的模板。試過哪些看[測試紀錄](docs/testing.zh-Hant.md)。
- 名稱旁有「1.8」的設定，要用 VCMI 1.8，1.7.5 沒有。名稱變黃並加上驚嘆號的設定，VCMI 不會使用。
- 重要的模板請匯出備份，清除瀏覽資料會把存在瀏覽器裡的內容一起刪掉。

這是參考 VCMI 製作的個人作品，和 VCMI、HotA、HD 版團隊無關。程式碼、介面文字和文件都有使用 AI（Claude）協助完成。

## 文件索引

**使用**

| 文件 | 內容 |
| --- | --- |
| [使用說明](docs/guide.zh-Hant.md) | 畫面、按鈕、儲存、讀取資料夾、放進 VCMI、限制 |
| [HotA 與 HD 版模板](docs/hota-hd.zh-Hant.md) | 讀取和匯出 `.h3t`、`rmg.txt`，哪些設定會略過 |
| [測試紀錄](docs/testing.zh-Hant.md) | 在哪些遊戲版本試過、結果如何、還沒測過什麼 |

**技術**

| 文件 | 內容 |
| --- | --- |
| [支援的 VCMI 版本與參數](docs/parameters.zh-Hant.md) | 對應的版本、地圖規則的差別，以及引擎不支援的參數 |
| [開發說明](docs/development.zh-Hant.md) | 建置、測試、檔案用途、新增語言和參數 |
| [引擎支援對照表](docs/engine-support.md) | 逐項對照和 VCMI 出新版時的更新步驟 |
| [HD、HotA 模板轉換比對](docs/format-comparison.md) | 轉換結果和遊戲實測 |
| [匯出 JSON 的比對](docs/json-check.md) | 匯入再匯出後內容是否相同 |

## 致謝

感謝 [vcmi/vcmi](https://github.com/vcmi/vcmi) 專案和所有貢獻者。這個工具的模板格式、內建模板和遊戲資料清單都來自這個專案，示意地圖的 1.8 規則移植自它的原始碼。

中文名稱來自 [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation)（繁體）和 [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation)（簡體），俄文名稱來自 [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus)，感謝翻譯的貢獻者。這三個專案沒有標示授權。

## 授權

GPL-2.0-or-later，全文見 [LICENSE](LICENSE)。

`templates/` 裡的 5 個模板取自 [VCMI](https://github.com/vcmi/vcmi) 的 `Mods/vcmi/Content/config/rmg/`，內容未修改。`src/rules18.js` 的地圖規則改寫自 VCMI 的 `lib/rmg/`。兩者的著作權屬於 VCMI 的貢獻者。

工具不含遊戲的圖片、音樂或程式。遊戲名稱和譯名的權利屬於原權利人，不在 GPL 授權範圍內。
