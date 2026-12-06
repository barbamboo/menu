// 菜單資料：想改品項、價格、說明，只要改這個檔案。
// 每個文字欄位都是 [中文, English]。price 可以是任何字串。
// when："day" 只在白天模式顯示、"night" 只在夜晚模式顯示、不寫就是兩邊都顯示。
const MENU = [
  { id: "cocktails", when: "night", nav: ["咖啡調酒", "Cocktails"],
    title: ["咖啡調酒", "Coffee Cocktails"],
    sub: ["同樣的食材，不同的風味展現。每杯 $320。", "Same ingredients. Different dimensions. $320 each."],
    spread: { zh: "assets/images/bamboo/menu-zh.jpg", en: "assets/images/bamboo/menu-en.jpg" },   // 設計菜單圖；不想顯示就刪掉這一行
    items: [
      { name: ["托米的瑪格麗特披薩", "Tommy’s Margarita Pizza"], price: "$320",
        desc: ["Banhez 梅斯卡爾／濃縮咖啡／番茄汁／自製羅勒糖漿／龍舌蘭糖漿／起司絲", "Banhez Mezcal / House blend espresso / Tomato juice / Homemade basil syrup / Agave syrup / Shredded cheese"],
        tag: ["煙燻、焦香、鹹鮮。宛如杯中的窯烤披薩。", "Smoky, charred, and savory. Like a wood-fired pizza in a glass."] },
      { name: ["麥香！我親愛的朋友", "My My My Dear Friend"], price: "$320",
        desc: ["Buffalo Trace 波本威士忌／巴西喜拉朵日曬／精品羅布斯塔／多力多滋／白芝麻", "Buffalo Trace / Brazil Cerrado Natural / Fine Robusta / Doritos / White sesame"],
        tag: ["熟悉的滋味，藏著意想不到的驚喜。", "A familiar taste, with a hidden surprise."] },
      { name: ["米布丁", "Rice Pudding"], price: "$320",
        desc: ["馬格利酒／蜂蜜燕麥奶／鮮奶油／馬里布白蘭姆酒／咖啡粉", "Makgeolli / Honey oat milk / Whipping cream / Malibu white rum / Ground coffee"],
        tag: ["絲滑、馥郁、盡情縱享。杯中的甜點。", "Velvety, luscious, and indulgent. Dessert in a glass."] },
      { name: ["愛爾蘭咖啡", "Irish Coffee"], price: "$320",
        desc: ["愛爾蘭威士忌／手沖咖啡／二號砂糖／鮮奶油", "Irish whiskey / Pour-over coffee / Brown sugar / Cream"],
        tag: ["溫潤、醇厚、歷久彌新。", "Warmth, mellow, and timeless."] },
      { name: ["衣索比亞通寧", "Ethiopia Tonic"], price: "$320",
        desc: ["琴酒／衣索比亞 G1 日曬／伯爵茶／脫醇白酒／通寧水", "Gin / Ethiopia G1 natural process / Earl gray tea / Dealcoholized white wine / Tonic water"],
        tag: ["茶香、柑橘與風土，盡在一杯之中。", "Tea, citrus, and terroir in one glass."] },
      { name: ["咖啡馬丁尼", "Espresso Martini"], price: "$320",
        desc: ["伏特加／咖啡利口酒／濃縮咖啡／可可苦精", "Vodka / Coffee liqueur / Espresso / Cacao bitters"],
        tag: ["提神醒腦，如一場甜蜜的逃亡。", "Sharp mind, sweet escape."] }
    ] },
  { id: "coffee", when: "day", nav: ["手沖", "Pour-over"],
    title: ["手沖與橄欖油咖啡", "Pour-over & Olive Oil Coffee"],
    sub: ["手沖咖啡 $180（兩支豆單擇一）", "Pour-over $180 — choose one of two beans"],
    items: [
      { name: ["衣索比亞 切爾巴 耶加雪菲 TOP G1 日曬", "Ethiopia Chelba Yirgacheffe TOP G1, Natural"], price: "$180" },
      { name: ["哥斯大黎加 塔拉珠 卡圖艾 黑蜜處理", "Costa Rica Tarrazu Catuai, Black Honey"], price: "$180" },
      { name: ["特級初榨橄欖油咖啡", "Extra Virgin Olive Oil Coffee"], price: "$240",
        desc: ["特級初榨橄欖油／手沖咖啡", "Extra virgin olive oil / Pour-over coffee"],
        tag: ["豐盈、和諧、令人心神愉悅。", "Exuberant, harmonious, and euphoric."] }
    ] },
  { id: "tea", when: "day", nav: ["茶", "Tea"],
    title: ["茶", "Tea"],
    items: [
      { name: ["舒緩茶", "Soothing Tea"], price: "$160" },
      { name: ["紅龍茶", "Red Dragon Tea"], price: "$160" },
      { name: ["梔子綠茶", "Gardenia Green Tea"], price: "$160" }
    ] },
  { id: "wine", when: "night", nav: ["脫醇酒", "Non-alc Wine"],
    title: ["脫醇紅白酒", "Non-alcoholic Wine"],
    items: [
      { name: ["脫醇紅酒", "Dealcoholized Red"], price: "$800" },
      { name: ["脫醇白酒", "Dealcoholized White"], price: "$800" }
    ] },
  { id: "food", nav: ["輕食甜點", "Food"],
    cols: [
      { title: ["輕食", "Light Bites"], items: [
        { name: ["墨西哥捲餅（鮪魚）", "Mexican Wrap (Tuna)"], price: "$90" },
        { name: ["鴨胸烤土司", "Roasted Duck Breast Toast"], price: "$80" },
        { name: ["鹽酥牛", "Salt & Pepper Beef"], soon: true } ] },
      { title: ["甜點", "Desserts"], items: [
        { name: ["煙燻巴斯克乳酪蛋糕", "Smoked Basque Cheesecake"], price: "$120", desc: ["一片 $120／兩片 $200", "1 slice $120 / 2 slices $200"] },
        { name: ["生乳酪蛋糕", "Raw Cheesecake"], price: "$130–140", desc: ["伯爵 $140／Oreo $130", "Earl Grey $140 / Oreo $130"] },
        { name: ["焦糖果子鬆餅佐冰淇淋", "Caramel Fruit Waffle with Ice Cream"], price: "$160" },
        { name: ["烤燕麥", "Baked Granola"], price: "$140" } ] }
    ] }
];
