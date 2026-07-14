# FSD 台灣審查進度

非官方公開追蹤頁。資料判定僅依財團法人車輛安全審驗中心官方頁面中「目前進度」的標示。

GitHub Actions 每小時執行一次 `scripts/update-progress.mjs`，讀取官方頁面並重新部署 `site/` 至 GitHub Pages。若官方頁面暫時無法連線，網站會沿用上一次成功取得的進度並清楚標示。

- 官方來源：https://www.vscc.org.tw/Home/Content/4562
- 網站：https://tonybinhewu.github.io/fsd-taiwan-progress/
