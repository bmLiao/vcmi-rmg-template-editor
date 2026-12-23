# 隨機地圖模板編輯器

[English](README.md)

《英雄無敵 3》隨機地圖模板的視覺化編輯器，點選地圖上的區域就能修改設定，不用再編輯文字檔。主要給 [VCMI](https://vcmi.eu) 使用，也支援 HotA 和 HD 版。

**[線上使用](https://bmliao.github.io/vcmi-rmg-template-editor/)**，不用安裝，檔案不會上傳。

[![編輯器畫面（英文介面）：滑鼠停在預覽地圖的區域上，顯示地形、怪物、城鎮、礦和寶物，右邊是這個區域的參數](docs/images/editor-en.png)](https://bmliao.github.io/vcmi-rmg-template-editor/)

- **邊改邊看：** 修改設定後，地圖會立即更新。
- **讀取和轉換：** 可以打開電腦上的模板，並在 VCMI、HotA、HD 版的格式之間轉換。轉換後的模板只實測過少數幾個，詳見[測試紀錄](docs/testing.zh-Hant.md)。
- **模組地形：** 可以選用高地、荒地、沙丘和柏油，並標明各自需要的模組。
- **四種語言：** 繁體中文、簡體中文、英文和俄文。

![編輯器畫面（英文介面）：「模組」開關打開，預覽地圖上有高地、荒地、沙丘和柏油，提示列出各需要哪個模組](docs/images/mods-en.png)

工具裡的預覽地圖是簡化的模擬，和遊戲實際產生的地圖會有出入。

## 文件

| 想知道什麼 | 看這裡 |
| --- | --- |
| 怎麼開始、怎麼放進遊戲 | [使用說明](docs/guide.zh-Hant.md) |
| HotA、HD 版模板 | [HotA 與 HD 版模板](docs/hota-hd.zh-Hant.md) |
| 在哪些遊戲版本試過 | [測試紀錄](docs/testing.zh-Hant.md) |
| 支援哪些 VCMI 版本和參數 | [VCMI 版本與參數](docs/parameters.zh-Hant.md) |
| 怎麼修改這個工具 | [開發說明](docs/development.zh-Hant.md) |

技術比對：[引擎支援對照表](docs/engine-support.md)、[模板轉換比對](docs/format-comparison.md)、[匯出 JSON 的比對](docs/json-check.md)

## 宣告

這是衍生自 VCMI 的非官方個人作品，與 VCMI、HotA、HD 版團隊無關。程式碼、介面文字和文件都有使用 AI（Claude）協助完成。

## 致謝

感謝 [vcmi/vcmi](https://github.com/vcmi/vcmi) 專案和所有貢獻者。這個工具的模板格式、內建模板、遊戲資料清單和地圖規則（1.8、1.7.5）都取自或參考這個專案。

中文名稱來自 [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation)（繁體）和 [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation)（簡體），俄文名稱來自 [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus)，感謝翻譯的貢獻者。這三個專案沒有標示授權。

## 授權

GPL-2.0-or-later，全文見 [LICENSE](LICENSE)。

`templates/` 裡的 5 個模板取自 [VCMI](https://github.com/vcmi/vcmi) 的 `Mods/vcmi/Content/config/rmg/`，內容未修改。`src/rules18.js` 的地圖規則改寫自 VCMI 的 `lib/rmg/`，`src/core.js` 的守衛強度公式取自 VCMI 的 `ObjectManager`，`src/data.js` 的遊戲資料清單從 VCMI 的設定檔產生。以上內容的著作權屬於 VCMI 的貢獻者。

工具不含遊戲的圖片、音樂或程式。遊戲名稱和譯名的權利屬於原權利人，不在 GPL 授權範圍內。
