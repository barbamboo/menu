# Bamboo Coffee & Cocktails 網站

以「中央大學咖啡研究社 社團之夜」網站為版型（Bootstrap 3 單頁），改成 Bamboo 的菜單網站，加上轉帳訂金的線上訂位。

## 怎麼和你原本的程式合在一起
這包只放「Bamboo 新增或要覆蓋的檔案」，模板原本的 `assets/bootstrap`、`assets/css/style.css`、`assets/js/*.js` 等請**保留在你的 repo 裡**（`index.html` 會載入它們）。

1. 把這包解壓縮，複製進你的 repo，覆蓋原本的 `index.html`。
2. 原本社團的圖片（`assets/images/` 裡除了 `bamboo/` 以外）和 `assets/js/home_page.js` 用不到，可以刪除。
3. 推到 GitHub，Settings → Pages → Source 選 `main` 分支、根目錄。

## 資料夾
```
index.html                     首頁（沿用模板結構）
assets/js/bamboo-menu.js       ★ 菜單品項、價格、說明，改這裡
assets/js/bamboo-config.js     ★ 訂位頁網址、Facebook／Instagram／Email
assets/js/bamboo.js            產生菜單與導覽列、語言切換
assets/css/bamboo.css          Bamboo 專用樣式與顏色（蓋在模板 style.css 之後）
assets/images/bamboo/          logo、首頁背景 hero.jpg、設計菜單圖 menu-zh/en.jpg
reserve/                       客人訂位頁（config.js 放時段、人數、訂金）
admin/                         店員後台（確認收款、取消）
supabase/                      後端：schema.sql、functions/api/index.ts
```

## 常見修改
| 想改什麼 | 改哪裡 |
|---|---|
| 價格、品項、說明 | `assets/js/bamboo-menu.js` |
| 社群連結、Email | `assets/js/bamboo-config.js`（留空就不顯示） |
| 設計菜單圖、首頁背景 | 換掉 `assets/images/bamboo/` 裡同名檔案 |
| 營業時間文字 | `index.html` 的首頁與 `id="reserve"` 區塊、`reserve/index.html` |
| 可訂時段、人數上限、訂金 | `reserve/config.js` **和** `supabase/functions/api/index.ts` 最上面的 `CFG`、`SHIFTS`（兩邊要一致） |
| 匯款帳號 | `supabase/functions/api/index.ts` 的 `CFG.bank` |
| 顏色 | `assets/css/bamboo.css` 最上面的 `:root` |

## 這次從模板拿掉的東西
Facebook SDK 與 App ID、Facebook 按讚與留言外掛、amung.us 訪客計數、咖啡廣場／倒數計時、沖煮參數圖表、獎項等社團專屬內容。

## 訂位系統上線步驟
### 1. 後端（Supabase）
1. 建立專案，在 SQL Editor 執行 `supabase/schema.sql`。
2. 部署 `supabase/functions/api/index.ts`，函式名稱 `api`，部署時加 `--no-verify-jwt`。
3. 在 Secrets 設定：

| 名稱 | 內容 |
|---|---|
| `RESEND_API_KEY` | Resend 的 API key（網域要先在 Resend 驗證） |
| `MAIL_FROM` | 寄件者，例如 `Bamboo <hello@你的網域>` |
| `SITE_URL` | 訂位頁網址，例如 `https://帳號.github.io/repo名稱/reserve`（結尾不加斜線） |
| `ADMIN_SECRET` | 店員後台密碼，自己訂一組長一點的 |

4. 把 `reserve/config.js` 裡的 `YOUR-PROJECT` 換成你的 Supabase 專案網址。
5. 用 Supabase 排程（pg_cron）每天呼叫一次 `POST .../api/remind`，標頭帶 `x-admin-secret`，客人前一天會收到提醒信。

### 2. 日常操作
1. 客人訂位、轉帳、填後五碼 → 狀態「待核對」。
2. 你到 `admin/` 後台對照入帳，按「確認收款」，客人收到訂位成功信。
3. 客人到店，用信上的訂金編號在 iCHEF 結帳時折抵。

## 上線前請測試
自己訂一筆位，從轉帳、填後五碼、後台確認到收信完整跑一遍。
