# JSON 比對結果

**這份只驗證 JSON。** 少數模板的遊戲實測結果在 [format-comparison.md](format-comparison.md)。

比對日期是 2026 年 12 月 22 日，使用 VCMI 1.8.0 開發版（`5f7a0bced`）的模板和格式定義 `config/schemas/template.json`。

| 檢查 | 結果 |
| --- | --- |
| VCMI 專案裡的 181 個模板，匯入後直接匯出 | 內容和欄位順序全部相同，只有註解和排版不保留 |
| 自製的模板，用上大部分欄位（自訂物件、遊戲設定、城鎮規則等），匯入後直接匯出 | 相同 |
| 在 4 個模板上操作各頁籤的控制項，共 2,737 次，其中 1,778 次改到內容 | 除了下面三個欄位，匯出都符合格式定義，也都能用當時的「復原」還原（這個按鈕後來拿掉了）。同類的清單項目只抽測前幾個 |

例外是 `townTypesLikeZone`、`townTypesNotLikeZone`、`townTypesRelatedToZoneTerrain`。VCMI 的程式會讀取但不使用，格式定義也沒有列出，編輯器已標為「引擎不支援」。
