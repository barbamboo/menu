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
