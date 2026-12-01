# 網站簡介

網站本身是純靜態頁面，放在 GitHub Pages 上；頁尾的訪客人數由另外部署的 Cloudflare Worker 提供。

<br>

## 技術棧

| 類別 | 技術 | 用途 |
|---|---|---|
| 前端 | HTML、CSS、JavaScript | 原生撰寫，不使用前端框架 |
| | Bootstrap 5.2.3、Start Bootstrap SB Admin 7.0.7 | 導覽列、側欄與基本元件 |
| | Canvas 2D | 粒子背景動畫 |
| | IntersectionObserver、matchMedia、localStorage、`<dialog>` | 畫面外暫停動畫、減少動態效果、記住配色與背景選擇、圖片檢視視窗 |
| 後端 | Cloudflare Workers（JavaScript） | 訪客計數 API：`POST /hit` 計數、`GET /stats` 讀取 |
| 資料庫 | Cloudflare D1（SQLite） | `daily_visits` 資料表，每天一列記錄造訪人次 |
| 基礎設施 | GitHub Pages | 靜態網站託管，推送到 `main` 後自動部署 |
| | Cloudflare | 執行訪客計數 Worker |
| | Wrangler 4.158.0 | 部署 Worker 的命令列工具 |
| | GoatCounter | 流量統計 |
| | Git、GitHub | 版本控制 |

<br>

## 使用的外部資源

### 網站架設與服務

| 資源 | 用途 | 相關檔案 |
|---|---|---|
| [GitHub Pages](https://pages.github.com/) | 託管整個網站 | 整個 repo |
| [Cloudflare Workers](https://workers.cloudflare.com/) | 頁尾「今日訪客／累計」的 API | `visitor-counter/src/index.js` |
| [Cloudflare D1](https://developers.cloudflare.com/d1/) | 儲存每天的造訪人次 | `visitor-counter/schema.sql` |
| [GoatCounter](https://www.goatcounter.com/) | 流量統計後台 | `index.html` 載入的 `count.js` |

<br>

### 模板與函式庫
其餘的樣式、粒子背景、格言打字效果與圖片檢視器都是自行撰寫，沒有使用其他外部函式庫

| 資源 | 版本 | 授權 | 用途 |
|---|---|---|---|
| [Start Bootstrap - SB Admin](https://startbootstrap.com/template/sb-admin) | 7.0.7 | MIT | 版面基礎：上方導覽列與側欄 |
| [Bootstrap](https://getbootstrap.com/) | 5.2.3 | MIT | 隨模板打包在 `css/styles.css` |

<br>

### 圖示

GitHub、LinkedIn、HackMD 與 YouTube 的標誌是各公司的商標，這裡只用來標示連到該服務的連結範例

| 圖示 | 來源 | 用在 |
|---|---|---|
| GitHub、LinkedIn | 官方標誌，向量圖形參考 [Simple Icons](https://simpleicons.org/) | 右上角按鈕 |
| HackMD | HackMD 官方網站圖示 | 右上角按鈕、專案的 Docker 文件連結 |
| YouTube | 依 YouTube 標誌繪製 | 右上角按鈕、專案的 Demo 影片連結 |
| 投影幕 | 自行繪製 | 專案簡報連結 |
| 📄 | 系統內建 emoji | 專案說明連結 |

<br>

### 網站連結到的外部平台

這些平台只在點擊連結時才會開啟，載入網頁時不會連線過去，以下為範例連結

| 平台 | 內容 |
|---|---|
| [GitHub](https://github.com) | 個人頁面、專案原始碼與說明 |
| [LinkedIn](https://www.linkedin.com) | 個人檔案 |
| [HackMD](https://hackmd.io) | 技術筆記、Docker 部署文件 |
| [YouTube](https://www.youtube.com) | 頻道與專案 Demo 影片 |
| Google 雲端硬碟 | 履歷 |
| Google 簡報 | 專案簡報 |
| Gmail | 點 Email 地址時直接開啟寫信畫面 |

<br>

## 隱私

- 訪客計數器只記錄每天的總人次，不儲存 IP、cookie 或任何能辨識訪客的資料。只有從本網站送出、看起來不像機器人的請求才會計數。
- 同一個瀏覽器一天只算一次。瀏覽器的 localStorage 只會記下「今天已經算過」的日期。
- GoatCounter 不使用 cookie，也不追蹤個別訪客。

## 專案結構

```text
JHWEB/
├── index.html            首頁
├── 404.html              找不到頁面時顯示
├── image-viewer.html     專案圖片的大圖檢視頁
├── README.md             本說明文件
├── css/
│   ├── styles.css        SB Admin 模板（含 Bootstrap）
│   └── portfolio.css     網站自己的樣式
├── js/
│   ├── scripts.js        導覽、配色與背景切換、格言打字、文字對齊、訪客人數
│   ├── particles.js      粒子背景
│   └── image-viewer.js   圖片檢視器
├── assets/img/
│   ├── portrait.jpg      大頭照
│   ├── icons/            按鈕與連結的圖示
│   └── projects/         專案架構圖與實驗結果圖
└── visitor-counter/      Cloudflare Worker 訪客計數器
    ├── src/index.js      計數 API
    ├── schema.sql        D1 資料表
    └── wrangler.toml     部署設定
```

## 更新與部署

- **網站**：推送到 `main` 後，GitHub Pages 會自動更新。
- **快取版本**：修改 CSS 或 JS 後，要一併更新各頁面引用網址後面的 `?v=` 版本號，避免瀏覽器沿用舊檔案。
- **訪客計數器**：在 `visitor-counter/` 資料夾執行 `npx wrangler@4.158.0 deploy`。
