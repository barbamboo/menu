create table reservations (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,             -- 訂金編號，結帳時在 iCHEF 輸入
  date date not null,                    -- 營業日（凌晨時段算前一天）
  time text not null,                    -- HH:MM，00:00–05:59 代表隔日凌晨
  party int not null,
  name text not null, phone text not null, email text not null,
  deposit int not null,
  trade_no text,                         -- 綠界交易編號
  pay_method text,                       -- card 刷卡 / 空白=轉帳
  last5 text,                            -- 客人填寫的匯款帳號後五碼
  status text not null default 'pending', -- pending 待轉帳 / reported 已填後五碼待核對 / paid 已確認 / cancelled
  reminded boolean not null default false,
  created_at timestamptz not null default now()
);
alter table reservations enable row level security; -- 不開放公開權限，只透過 Edge Function 存取
-- 新版 Supabase 不會自動開放新資料表，要明確授權給後端角色（只給 service_role，不給 anon）
grant select, insert, update, delete on public.reservations to service_role;
grant select, insert, update, delete on table reservations to service_role; -- 新專案的資料表不會自動開放，要明確授權給後端角色

-- 公休日設定（後台「公休日設定」會寫入這裡）
create table settings (key text primary key, value jsonb not null);
alter table settings enable row level security;
grant select, insert, update, delete on table settings to service_role;
insert into settings (key, value) values ('closures', '{"weekdays":[1],"dates":[]}') on conflict do nothing;


-- 白天線上點餐：僅允許伺服器 Edge Function 透過 service_role 存取
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null,
  customer_name text not null, phone text not null,
  fulfillment text not null check (fulfillment in ('dinein','takeaway')),
  pickup_time text,
  table_no text, note text,
  items jsonb not null, total int not null check (total >= 0),
  status text not null default 'new' check (status in ('new','accepted','preparing','ready','completed','cancelled')),
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select, insert, update, delete on public.orders to service_role;


-- 訂單工作台效能索引（重複執行安全）
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_created_at_idx on public.orders (status, created_at desc);

-- Existing installations: add pickup time without recreating orders.
alter table public.orders add column if not exists pickup_time text;

-- 輕食與甜點品項表：後台「輕食與甜點品項」改的內容，會同步到首頁菜單與白天線上點餐
-- 重複執行安全；不會刪除或覆蓋已經存在的品項。
create table if not exists public.menu_items (
  id text primary key,
  category text not null check (category in ('food','dessert')),   -- food 輕食 / dessert 甜點
  name_zh text not null,
  name_en text not null default '',
  desc_zh text not null default '',
  desc_en text not null default '',
  price int not null check (price >= 0 and price <= 20000),
  status text not null default 'on' check (status in ('on','soldout','soon','hidden')),  -- 供應中／售完／即將推出／隱藏
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.menu_items enable row level security;
revoke all on public.menu_items from anon, authenticated;
grant select, insert, update, delete on public.menu_items to service_role;

insert into public.menu_items (id, category, name_zh, name_en, desc_zh, desc_en, price, status, sort) values
 ('wrap-tuna','food','墨西哥捲餅（鮪魚）','Mexican Wrap (Tuna)','','',90,'on',10),
 ('duck-toast','food','鴨胸烤土司','Roasted Duck Breast Toast','','',80,'on',20),
 ('beef-salt','food','鹽酥牛','Salt & Pepper Beef','','',0,'soon',30),
 ('basque','dessert','煙燻巴斯克乳酪蛋糕','Smoked Basque Cheesecake','單片','1 slice',120,'on',10),
 ('cheesecake-earl','dessert','生乳酪蛋糕（伯爵）','Raw Cheesecake (Earl Grey)','','',140,'on',20),
 ('cheesecake-oreo','dessert','生乳酪蛋糕（Oreo）','Raw Cheesecake (Oreo)','','',130,'on',30),
 ('waffle-ice','dessert','焦糖果子鬆餅佐冰淇淋','Caramel Fruit Waffle with Ice Cream','','',160,'on',40),
 ('granola','dessert','烤燕麥','Baked Granola','','',140,'on',50)
on conflict (id) do nothing;
