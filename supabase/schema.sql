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
