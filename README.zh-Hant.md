# 隨機地圖模板編輯器

[English](README.md)

《英雄無敵 3》隨機地圖模板的視覺化編輯器，點選地圖上的區域就能修改設定，不用再編輯文字檔。主要給 [VCMI](https://vcmi.eu) 使用，也支援 HotA 和 HD 版。

**[線上使用](https://bmliao.github.io/vcmi-rmg-template-editor/)**，不用安裝，檔案不會上傳。

<p align="center"><a href="https://bmliao.github.io/vcmi-rmg-template-editor/"><img src="docs/images/main-zh-Hant.gif" width="360" alt="手機上的編輯器：擲骰子、切換地表和地下、長按看區域內容、選擇標籤、拖曳區域大小、更換地形，地圖都跟著變化"></a></p>

- **邊改邊看：** 修改設定後，地圖會立即更新。
- **電腦、手機都能用：** 版面會配合畫面大小調整。
- **四種語言：** 繁體中文、簡體中文、英文和俄文。

預覽地圖是簡化的模擬，和遊戲實際產生的地圖會有出入。

## 在地圖上編輯

擲骰子可以換一種配置，右上角切換地表和地下，滑到區域上看內容，點一下就能編輯，滾輪可以放大。

![擲骰子換一張地圖，切換到地下再回來，滑鼠移到區域上顯示內容，點一下打開設定，拖曳大小時地圖跟著變，再用滾輪放大](docs/images/map-zh-Hant.gif)

## 選擇地圖要顯示什麼

城、路、守衛、門、礦、寶物都可以分別開關。打開「模組」後，區域還能選用高地、荒地、沙丘和柏油，提示會列出各自需要的模組。

![依序關閉再打開寶物、礦、路和城，再切換「模組」開關，隨機地形跟著改變](docs/images/show-zh-Hant.gif)

## 新增和匯出模板

![「新增模板」選單有複製目前的模板、匯入檔案；「匯出模板」選單有 VCMI .json、HotA .h3t、HD rmg.txt、存到 VCMI](docs/images/files-zh-Hant.gif)

| 格式 | 打開 | 匯出 |
| --- | --- | --- |
| VCMI `.json` | 可以 | 可以 |
| HotA `.h3t` | 可以 | 可以，HotA 1.7 的格式 |
| HD 版 `rmg.txt` | 可以 | 可以 |
| 模板或模組資料夾，包含打包成 `Content.zip` 的模組 | 可以，限電腦 | 「存到 VCMI」會寫成獨立模組（限電腦版 Chrome 或 Edge，並打開電腦裡的 `index.html`） |

- **能編輯的內容：** 玩家數、地圖大小和水域，各區域的大小、地形、城鎮、怪物、礦、寶物和物件，區域之間的路線和守衛，以及英雄、寶物、魔法、技能的禁用。
- **轉換會少什麼：** 各格式支援的設定不同。匯出成 HotA 或 HD 版之前，會先列出帶不過去的設定，詳見 [HotA 與 HD 版模板](docs/hota-hd.zh-Hant.md)。
- **實測範圍：** 轉換後的模板只實測過少數幾個，詳見[測試紀錄](docs/testing.zh-Hant.md)。

## 直式畫面

往下捲動時，地圖會縮成浮動小窗。可以拖到不擋住的位置，也可以直接點上面的區域切換編輯。觸控螢幕沒有滑入，在完整的地圖上長按就能看區域內容，按住移動可以看其他區域。

<img src="docs/images/phone-zh-Hant.gif" width="300" alt="往下捲動時地圖變成浮動小窗，拖到另一邊，並跟著大小滑桿改變">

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

以下內容來自 [VCMI](https://github.com/vcmi/vcmi)，著作權屬於 VCMI 的貢獻者：

- `templates/`：5 個模板取自 `Mods/vcmi/Content/config/rmg/`，內容未修改。
- `src/rules18.js`：地圖規則改寫自 `lib/rmg/`。
- `src/core.js`：守衛強度公式取自 `ObjectManager`。
- `src/data.js`：遊戲資料清單從 VCMI 的設定檔產生。

關於遊戲：

- 遊戲名稱和譯名的權利屬於原權利人，不在 GPL 授權範圍內。
- 工具不含遊戲的圖片、音樂或程式。
