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
