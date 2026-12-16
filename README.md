# Bamboo Coffee & Cocktails 網站

菜單網站 + 線上訂位（綠界刷卡或轉帳付訂金）。菜單放 GitHub Pages，訂位後端用 Supabase。網站是獨立的，不需要任何外部模板檔案。

## 資料夾
```
index.html                     首頁
assets/js/bamboo-menu.js       ★ 菜單品項、價格、說明，改這裡
assets/js/bamboo-config.js     ★ 訂位頁網址、Facebook／Instagram／Email
assets/js/bamboo.js            產生菜單與導覽列、語言切換
assets/css/bamboo.css          樣式與顏色（最上面的 :root）
assets/images/bamboo/          logo.png、搖盪的竹子 bamboo.gif、設計菜單圖 menu-zh/en.jpg
reserve/                       客人訂位頁（滾輪選時間、刷卡或轉帳）
  config.js                    ★ API 網址、時段、人數、訂金、付款方式
admin/                         店員後台（確認收款、取消）
supabase/                      後端：schema.sql、functions/api/index.ts
```

## 常見修改
| 想改什麼 | 改哪裡 |
|---|---|
| 價格、品項、說明 | `assets/js/bamboo-menu.js` |
| 社群連結、Email | `assets/js/bamboo-config.js`（留空就不顯示） |
| 設計菜單圖、竹子動畫、logo | 換掉 `assets/images/bamboo/` 裡同名檔案 |
| 哪些品項在白天／夜晚顯示 | `assets/js/bamboo-menu.js` 每個區塊的 `when`（`"day"` 白天、`"night"` 夜晚、不寫＝兩邊都有） |
| 白天／夜晚的顏色 | `assets/css/bamboo.css` 最上面兩組顏色變數 |
| 可訂時段、人數上限、訂金 | `reserve/config.js` **和** `supabase/functions/api/index.ts` 最上面的 `CFG`、`SHIFTS`（兩邊要一致） |
| 只收刷卡或只收轉帳 | `reserve/config.js` 的 `PAY` |
| 匯款資訊 | `reserve/config.js` 的 `BANK`（訂位頁顯示）和 `supabase/functions/api/index.ts` 的 `CFG.bank`（Email 顯示） |
| 訂金（目前每位 $200） | `reserve/config.js` 的 `FLAT`／`PER_PERSON` **和** `index.ts` 的 `CFG.flat`／`CFG.perPerson`；改成每筆訂位固定金額就設 `PER_PERSON = 0`、`FLAT = 金額` |
| 公休日（每週固定／特定日期） | 後台 `admin/` 的「公休日設定」，不用改程式 |
| 營業時間文字 | `index.html`、`reserve/index.html` |

## 更新 GitHub（在 Codespaces 終端機）
把新的 `bamboo-site.zip` 拖進 Codespaces 左邊檔案列表，再貼這一行：
```
rm -rf assets reserve admin supabase index.html && unzip -o bamboo-site.zip && cp -r bamboo-site/. . && rm -rf bamboo-site bamboo-site.zip && git add -A && git commit -m "update" && git push
```
Settings → Pages 設定 main 分支、/(root)。

## 訂位後端上線
1. Supabase 專案，SQL Editor 執行 `supabase/schema.sql`（已經建過舊版資料表的話，先刪掉重建，或補欄位 `trade_no text`、`pay_method text`）。新版 Supabase 建表後還要授權給 `service_role`（schema.sql 最後一行已包含），否則訂位會出現 permission denied。
2. 部署 `supabase/functions/api/index.ts`，函式名稱 `api`，部署時加 `--no-verify-jwt`。
3. Secrets：

| 名稱 | 內容 |
|---|---|
| `RESEND_API_KEY` | Resend 的 API key（網域要先在 Resend 驗證） |
| `MAIL_FROM` | 寄件者，例如 `Bamboo <hello@你的網域>` |
| `SITE_URL` | 訂位頁網址，例如 `https://帳號.github.io/儲存庫名稱/reserve`（結尾不加斜線） |
| `ADMIN_SECRET` | 店員後台密碼 |
| `ECPAY_MERCHANT_ID` `ECPAY_HASH_KEY` `ECPAY_HASH_IV` | 綠界的商店代號與金鑰 |
| `ECPAY_ENV` | 測試時不設定（使用綠界測試環境）；正式上線改成 `prod` |

4. 把 `reserve/config.js` 與 `admin` 用到的 `YOUR-PROJECT` 換成你的 Supabase 專案網址。
5. 每天用 Supabase 排程呼叫一次 `POST .../api/remind`，標頭帶 `x-admin-secret`，客人前一天會收到提醒信。

## 付款流程
- **刷卡**：客人選信用卡 → 跳轉綠界付款 → 成功後系統自動確認訂位，寄確認信。
- **轉帳**：客人轉帳後填後五碼 → 你到 `admin/` 後台核對入帳，按「確認收款」才會寄確認信。
- 兩種都會有「訂金編號」，客人到店後在 iCHEF 結帳時輸入並折抵訂金。

## 上線前請測試
先用綠界測試環境（綠界開發者文件有測試商店與測試卡號）：訂一筆位，刷卡與轉帳兩條路都完整跑一遍，確認有收到信。

## 後台（admin/）
- 選營業日後按「載入」：上方卡片顯示當天組數、人數、已收訂金、待處理；下方有「時段統計」（每小時幾組幾人）和訂位清單。
- 「匯出全部 CSV」會下載所有訂位（含已取消），Excel 可直接開啟。
- 轉帳的訂位在這裡按「確認收款」，客人才會收到確認信。

## 寄信設定（客人確認信、提醒信、通知店家）
系統會寄三種信：客人的「請付訂金」「訂位成功」「前一天提醒」，以及通知你自己的「新訂位／匯款待核對／刷卡入帳」。**沒設定寄信服務的話，一封信都不會寄。**

在 Supabase → Edge Functions → Secrets 設定，二選一：
- **方案 A：Resend**（有自己網域時建議）：`RESEND_API_KEY`、`MAIL_FROM`（例如 `Bamboo <hello@你的網域>`）。沒有驗證網域時，Resend 的測試寄件者只能寄到你註冊 Resend 的信箱。
- **方案 B：Google 轉寄**（不用網域）：
  1. 用要當寄件者的 Gmail 打開 script.google.com，新增專案，把 `supabase/mail-relay.gs` 的內容貼進去，改掉 `SECRET`。
  2. 右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」→ 執行身分「我」、存取權「所有人」→ 部署，並同意寄信授權。
  3. 複製網頁應用程式網址（結尾是 `/exec`），設定 Secrets：`MAIL_WEBHOOK_URL`（那個網址）、`MAIL_WEBHOOK_SECRET`（同 `SECRET`）。
  4. Gmail 每天可寄的信有上限，一般小店夠用，實際數字以 Google 為準。

不管哪個方案，再加上 `OWNER_EMAIL`（你要收通知的信箱）。設好後到後台按「寄測試信」確認。
