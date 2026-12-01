# 網站簡介

網站本身是純靜態頁面，放在 GitHub Pages 上；頁尾的訪客人數由另外部署的 Cloudflare Worker 提供

<br>

## Tech Stack

<table>
  <thead>
    <tr><th>類別</th><th>技術</th><th>用途</th></tr>
  </thead>
  <tbody>
    <tr><td rowspan="8" align="center"><b>前端</b></td><td>HTML、CSS、JavaScript</td><td>原生撰寫，不使用前端框架</td></tr>
    <tr><td>Bootstrap 5.2.3</td><td>基本元件與格線</td></tr>
    <tr><td>Start Bootstrap SB Admin 7.0.7</td><td>上方導覽列與側欄版面</td></tr>
    <tr><td>Canvas 2D</td><td>粒子背景動畫</td></tr>
    <tr><td>IntersectionObserver</td><td>格言離開畫面時暫停打字效果</td></tr>
    <tr><td>matchMedia</td><td>依系統的「減少動態效果」設定停用動畫</td></tr>
    <tr><td>localStorage</td><td>記住配色、背景選擇與當天是否已計數</td></tr>
    <tr><td><code>&lt;dialog&gt;</code></td><td>圖片檢視視窗</td></tr>
    <tr><td align="center"><b>後端</b></td><td>Cloudflare Workers（JavaScript）</td><td>訪客計數 API：<code>POST /hit</code> 計數、<code>GET /stats</code> 讀取</td></tr>
    <tr><td align="center"><b>資料庫</b></td><td>Cloudflare D1（SQLite）</td><td><code>daily_visits</code> 資料表，每天一列記錄造訪人次</td></tr>
    <tr><td rowspan="5" align="center"><b>基礎設施</b></td><td>GitHub Pages</td><td>靜態網站託管，推送到 <code>main</code> 後自動部署</td></tr>
    <tr><td>Cloudflare</td><td>執行訪客計數 Worker</td></tr>
    <tr><td>Wrangler 4.158.0</td><td>部署 Worker 的命令列工具</td></tr>
    <tr><td>GoatCounter</td><td>流量統計</td></tr>
    <tr><td>Git、GitHub</td><td>版本控制</td></tr>
  </tbody>
</table>

<br>

## 隱私

- 訪客計數器只記錄每天的總人次，不儲存 IP、cookie 或任何能辨識訪客的資料。只有從本網站送出、看起來不像機器人的請求才會計數。
- 同一個瀏覽器一天只算一次。瀏覽器的 localStorage 只會記下「今天已經算過」的日期。
- GoatCounter 不使用 cookie，也不追蹤個別訪客。

<br>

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
