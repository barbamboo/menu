-- Bamboo daytime menu seed. Existing item rows are preserved.
do $$
declare c record;
begin
 for c in select conname from pg_constraint where conrelid='public.menu_items'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%category%'
 loop execute format('alter table public.menu_items drop constraint %I',c.conname); end loop;
end $$;
alter table public.menu_items add constraint menu_items_category_check check(category in ('beverage','food','dessert'));
insert into public.menu_items(id,category,name_zh,name_en,desc_zh,desc_en,price,status,sort) values
('coffee-0','beverage','衣索比亞 切爾巴 耶加雪菲 TOP G1 日曬','Ethiopia Chelba Yirgacheffe TOP G1, Natural','','',180,'on',10),
('coffee-1','beverage','哥斯大黎加 塔拉珠 卡圖艾 黑蜜處理','Costa Rica Tarrazu Catuai, Black Honey','','',180,'on',20),
('coffee-2','beverage','特級初榨橄欖油咖啡','Extra Virgin Olive Oil Coffee','特級初榨橄欖油／手沖咖啡','Extra virgin olive oil / Pour-over coffee',240,'on',30),
('tea-3','beverage','舒緩茶','Soothing Tea','','',160,'on',40),
('tea-4','beverage','紅龍茶','Red Dragon Tea','','',160,'on',50),
('tea-5','beverage','梔子綠茶','Gardenia Green Tea','','',160,'on',60),
('wine-0','beverage','脫醇紅酒','Dealcoholized Red Wine','','',800,'on',70),
('wine-1','beverage','脫醇白酒','Dealcoholized White Wine','','',800,'on',80),
('food-6','food','墨西哥捲餅（鮪魚）','Mexican Wrap (Tuna)','','',90,'on',10),
('food-7','food','鴨胸烤土司','Roasted Duck Breast Toast','','',80,'on',20),
('food-8','dessert','煙燻巴斯克乳酪蛋糕','Smoked Basque Cheesecake','單片 $120','1 slice $120',120,'on',30),
('raw-cheesecake-earl','dessert','生乳酪蛋糕（伯爵）','Earl Grey Cheesecake','伯爵風味','Earl Grey',140,'on',40),
('raw-cheesecake-oreo','dessert','生乳酪蛋糕（Oreo）','Oreo Cheesecake','Oreo',130,'on',50),
('food-10','dessert','焦糖果子鬆餅佐冰淇淋','Caramel Fruit Waffle with Ice Cream','','',160,'on',60),
('food-11','dessert','烤燕麥','Baked Granola','','',140,'on',70),
('food-9','food','鹽酥牛','Taiwanese Salt & Pepper Beef','','',0,'soon',30)
on conflict(id) do nothing;
