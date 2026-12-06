# pwhc Personal Website

我的個人網站，整理圖論研究、資安專題、競賽，以及在資研社的經驗。
網站使用原生 HTML、CSS 和 JavaScript 製作，沒有使用前端框架或建置工具。

## 網站內容

- **Projects**：披薩圖研究、AIS3 電子書安全研究、資安競賽與資研社相關經驗，支援分類瀏覽及作品詳細介紹。
- **Pizza Graph**：互動式披薩圖，可以移除頂點，觀察剩餘圖是否存在漢密頓圈。
- **Terminal**：模擬終端機，可使用 `ls`、`cd`、`cat`、`tree`、`grep` 等指令瀏覽內容，也能透過 `open` 開啟作品或 HackMD。
- **Contact Card**：可開啟個人名片並複製文字內容。

## 專案結構

```text
.
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    └── js/
        ├── main.js
        ├── graph.js
        ├── projects.js
        ├── terminal.js
        └── data/
            ├── projects-data.js
            └── terminal-data.js
```

## 本機預覽

下載或 clone 專案後，直接用瀏覽器開啟 `index.html` 即可，不需要額外安裝套件。
也可以用 VS Code 的 Live Server 預覽。

## Blog 同步

Blog 同步 HackMD 個人頁面 `@pwhc` 上已公開發表的筆記。新增筆記時，在 HackMD 公開發表即可。更新舊文章時，直接在 HackMD 修改筆記。每次部署都會重新抓取文章內容，首頁顯示依發表日期排序的前三篇，`blog.html` 列出全部文章。

在 GitHub 的 Settings → Pages → Build and deployment 將 Source 設為 GitHub Actions。推送到 `main` 時會觸發部署，同步也排定每小時第 17 分執行一次。要立即同步，可在 GitHub 的 Actions → Sync HackMD Blog 點 Run workflow，選擇 `main` 並執行。若這次同步失敗，網站會繼續顯示上一次成功部署的版本。
