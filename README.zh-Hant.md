# 隨機地圖模板編輯器

[English](README.md)

《英雄無敵 3》隨機地圖模板的視覺化編輯器，給 [VCMI](https://vcmi.eu) 使用，也支援 HotA 和 HD 版。

**[線上使用](https://bmliao.github.io/vcmi-rmg-template-editor/)**，電腦、手機都能用，不用安裝，檔案不會上傳。

<p align="center"><a href="https://bmliao.github.io/vcmi-rmg-template-editor/"><img src="docs/images/main-zh-Hant.gif" width="360" alt="手機上的編輯器：擲骰子、切換地表和地下、長按看區域內容、選擇標籤、拖曳區域大小、更換地形，地圖都跟著變化，最後挑兩種玩法產生新模板，背景各自暈開不同的顏色"></a></p>

## 在地圖上編輯

![擲骰子換一張地圖，切換到地下再回來，滑鼠移到區域上顯示內容，點一下打開設定，拖曳大小時地圖跟著變，再用滾輪放大](docs/images/map-zh-Hant.gif)

## 選擇地圖要顯示什麼

![依序關閉再打開寶物、礦、路和城，再切換「模組」開關，隨機地形跟著改變](docs/images/show-zh-Hant.gif)

## 新增和匯出模板

VCMI `.json`、HotA `.h3t`、HD 版 `rmg.txt` 都能打開和匯出。[轉換時會少什麼](docs/hota-hd.zh-Hant.md)

![「新增模板」選單有全新模板（附「隨機配置」開關）、複製目前的模板、匯入檔案；「匯出模板」選單有 VCMI .json、HotA .h3t、HD rmg.txt、存到 VCMI](docs/images/files-zh-Hant.gif)

## 快速建置（試驗中）

從 24 種玩法挑一種，直接產生一張全新的模板，背景也會染上那種玩法的顏色。[玩法一覽](docs/guide.zh-Hant.md#快速建置)

![按「隨機配置」跳出六種玩法，滑過去看說明和骨架圖，換一批，再選一種產生新模板，地圖跟著換掉，背景像水滴暈開般染上玩法的顏色，最後回到原本的模板](docs/images/quick-zh-Hant.gif)

## 手機和直式畫面

<img src="docs/images/phone-zh-Hant.gif" width="300" alt="往下捲動時地圖變成浮動小窗，從下面拖到上面，並跟著大小滑桿改變">

預覽地圖是簡化的模擬，和遊戲實際產生的地圖會有出入。

## 文件

- [使用說明](docs/guide.zh-Hant.md)：怎麼開始、怎麼放進遊戲
- [HotA 與 HD 版模板](docs/hota-hd.zh-Hant.md)
- [測試紀錄](docs/testing.zh-Hant.md)：在哪些遊戲版本試過
- [VCMI 版本與參數](docs/parameters.zh-Hant.md)
- [開發說明](docs/development.zh-Hant.md)
- 技術比對：[引擎支援](docs/engine-support.md)、[模板轉換](docs/format-comparison.md)、[匯出 JSON](docs/json-check.md)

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
