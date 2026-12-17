// 菜單資料：想改品項、價格、說明，只要改這個檔案。
// 每個文字欄位都是 [中文, English]。price 可以是任何字串。
// when："day" 只在白天模式顯示、"night" 只在夜晚模式顯示、不寫就是兩邊都顯示。
// 小工具：it＝一般品項（中文名、英文名、成分、價格）；sig＝特調（含故事）；fd＝餐點（含說明）
const it = (zh, en, ing, price) => ({ name: [zh, en], price, desc: [ing, ing] });
const sig = (zh, en, ing, story) => ({ name: [zh, en], price: "$380", desc: [ing, ing], tag: [story, signatureStoriesEn[zh] || story] });
const foodDescriptionsEn = {
  "9 吋披薩起司四重奏": "Four distinctive cheeses melt together over a freshly baked, golden-crisp crust. Rich, layered, and full of comforting cheese flavor.",
  "煙燻鴨胸盤": "Cherrywood-smoked duck breast, slowly cooked to preserve its juices and delicate smoky aroma. Crisp on the outside, tender within, and sliced to showcase its rich texture.",
  "墨西哥玉米片": "Crispy tortilla chips topped with melted cheese, jalapeños, and our house salsa. A savory, tangy classic made for sharing.",
  "焗烤洋菇佐香酥吐司": "Juicy mushrooms baked under a rich, creamy cheese topping until golden and bubbling. Served with toasted bread to soak up every bit of flavor.",
  "鮮蝦時蔬冷盤": "Sweet, tender shrimp served with seasonal vegetables and a refreshing house dressing — a light, crisp starter.",
  "酥炸金黃脆薯": "Golden fries with a crisp exterior and fluffy center, seasoned with salt, black pepper, and Italian herbs. Best enjoyed hot.",
  "炸物拼盤": "A generous platter of golden fries, crispy chicken bites, and cheese sticks — perfect for sharing.",
  "煙燻鴨胸黃金吐司佐香草醬": "Smoky duck breast and house herb sauce on crisp golden toast. A savory bite-sized favorite.",
  "番茄海鮮湯": "A slow-simmered tomato and herb broth, enriched with the natural sweetness of shrimp and shellfish, finished with fresh basil and black pepper.",
  "薑絲蛤蜊湯": "Fresh clams simmered with delicate ginger strips and basil. Warm, clean, and full of natural briny flavor.",
  "酒客肉類拼盤": "A generous selection of grilled favorites: beef rolls with pickled chili, beef short ribs, pork and scallion rolls, pork belly, chicken wings, cartilage, zucchini, and dried tofu.",
  "深夜下酒拼盤": "A late-night assortment of beef rolls with pickled chili, beef short ribs, crispy chicken skin, chicken hearts, chicken thigh, chicken wings, tofu skin, and Taiwanese tempura.",
  "微醺小酌拼盤": "A sharing platter of grilled zucchini and green beans, Taiwanese sticky rice sausage, cuttlefish balls, tofu skin, egg tofu, Taiwanese tempura, and dried tofu."
};
const fd = (zh, en, price, text) => ({ name: [zh, en], price, desc: [text, foodDescriptionsEn[zh] || "A house-made dish, prepared fresh and served to share."] });
const signatureStoriesEn = {
  "鎖春愁": "A fruit-forward take on early spring, bright and juicy with a gentle sweetness and a crisp, lingering finish.",
  "仲夏夢": "A midsummer reverie of watermelon and tea, carried by a gentle breeze and a cool, lingering finish.",
  "折秋思": "Toasted, nutty depth meets the mellow warmth of early autumn — contemplative, rounded, and quietly comforting.",
  "度冬香": "A composed winter profile: layered tea and osmanthus fragrance, opening slowly into a warm, elegant finish.",
  "蟬時雨": "Inspired by Shu-u, the summer cicada rain. A meeting of matcha, tea, and gin — gently bitter, aromatic, and fleeting.",
  "撒旦的探戈": "Inspired by Sátántangó: a restless dance of rum, herbs, ginger, and a subtle touch of Sichuan pepper.",
  "安和橋": "Aged banana rum brings the passage of time; chestnut whiskey adds a steady, resonant depth, while jasmine tea leaves a delicate floral finish. A drink about memory, change, and the stories we carry.",
  "魯冰花": "Inspired by the film The Dull-Ice Flower and the quiet beauty of roadside magnolias. Papaya, gin, and magnolia come together in a gentle tribute to lives that bloom without asking to be seen.",
  "後世人再會": "Inspired by a song of waiting and farewell. Cherry, Aperol, and cranberry create a vivid sweetness, followed by a brief spark of Tabasco — like words left unsaid.",
  "海邊的海明威": "A coastal take on the Daiquiri. White rum, cucumber, passion fruit, sea salt, and tonic evoke Hemingway’s life by the sea: crisp, bracing, and quietly introspective.",
  "安和橋": "A drink about memory and change. Aged banana rum brings the passage of time; chestnut-infused whiskey adds depth, while jasmine tea leaves a quiet floral finish. May it bring to mind a story of your own.",
  "魯冰花": "Inspired by the film The Dull-Ice Flower and the magnolia sellers found at roadside intersections. This drink is a quiet tribute to lives that bloom without asking to be seen.",
  "後世人再會": "Inspired by a song of waiting, longing, and farewell. Cherry, Aperol, and cranberry bring a vivid sweetness, while a touch of Tabasco leaves a fleeting spark — like words never spoken.",
  "海邊的海明威": "A coastal take on the Daiquiri. White rum, cucumber, passion fruit, sea salt, and tonic evoke Hemingway’s life by the sea: crisp, bracing, and quietly introspective."
};

const MENU = [
  { id: "cocktails", when: "day", nav: ["咖啡調酒", "Cocktails"],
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
  { id: "wine", when: "day", nav: ["脫醇酒", "Non-alc Wine"],
    title: ["脫醇紅白酒", "Non-alcoholic Wine"],
    items: [
      { name: ["脫醇紅酒", "Dealcoholized Red"], price: "$800" },
      { name: ["脫醇白酒", "Dealcoholized White"], price: "$800" }
    ] },
  { id: "food", when: "day", nav: ["輕食甜點", "Food"],
    cols: [
      { title: ["輕食", "Light Bites"], items: [
        { name: ["墨西哥捲餅（鮪魚）", "Mexican Wrap (Tuna)"], price: "$90" },
        { name: ["鴨胸烤土司", "Roasted Duck Breast Toast"], price: "$80" },
        { name: ["鹽酥牛", "Salt & Pepper Beef"], soon: true } ] },
      { title: ["甜點", "Desserts"], items: [
        { name: ["煙燻巴斯克乳酪蛋糕", "Smoked Basque Cheesecake"], price: "$120", desc: ["單片 $120", "1 slice $120"] },
        { name: ["生乳酪蛋糕", "Raw Cheesecake"], price: "$130–140", desc: ["伯爵 $140／Oreo $130", "Earl Grey $140 / Oreo $130"] },
        { name: ["焦糖果子鬆餅佐冰淇淋", "Caramel Fruit Waffle with Ice Cream"], price: "$160" },
        { name: ["烤燕麥", "Baked Granola"], price: "$140" } ] }
    ] },
  // ===================== 夜晚菜單 =====================
  // 之後要新增紅白酒、威士忌：複製下面任一個區塊，改 id、title、items 即可（when 維持 "night"）。
  { id: "sig-klaus", when: "night", nav: ["特調", "Signature"],
    title: ["Klaus’s Signature", "Klaus’s Signature"], sub: ["每杯 $380", "$380 each"],
    items: [
      sig("鎖春愁", "No.1 Vivaldi – The Four Seasons “Spring”", "Gin, Dita, Fino", "春色撩人，愁緒難收，一鎖解憂，幽香常伴"),
      sig("仲夏夢", "No.2 Vivaldi – The Four Seasons “Summer”", "Rum, Blush Black Tea, Watermelon", "夏夜晚風吹拂，迷離、微涼而優雅<br>沁入心脾的夏日狂想微醺詩篇"),
      sig("折秋思", "No.3 Vivaldi – The Four Seasons “Autumn”", "Peanut Butter Washed Rum, Handmade Fragrant Marigolds Syrup", "濃稠化不開斑駁、初秋早晚的涼意，<br>是歲月沈澱後的熟稔，不足以說出口的等待"),
      sig("度冬香", "No.4 Vivaldi – The Four Seasons “Winter”", "Gin, Mixed Tea, Handmade Osmanthus Fragrans Syrup", "凜冬的沉靜在香氣中炸裂，<br>那是最深沉、最內斂的自我獨白，也是再度等待春季的醞釀"),
      sig("蟬時雨", "SEMISHIGURE", "Gin, Matcha, Blush Black Tea, Sparkling Water",
        "• 所有相遇，都是久別重逢<br>偶有苦澀，常見壓抑；<br>極致忍耐，方得常香。<br><br>• 夏日路間的蟬鳴猶如午後的雷陣雨，淋得一身濕熱<br>成長的代價，是否是我習慣了那場雷雨<br>卻不再聽聞蟬鳴？<br>發乎情而止於禮，我們都不再躁動<br>逝去的夏日、戛然而止的蟬鳴<br>終將歸於寂靜<br><br>（設計靈感來自日本作家藤澤周平〈蟬時雨〉）"),
      sig("撒旦的探戈", "Sátántangó", "Rum, Herb Syrup, Ginger Ale, Sea Salt Rim, Japanese Prickly-ash Seeds",
        "• 跳舞，是不是一種沒目的的行走？<br>前進、後退、前進、後退，然後回到初始位置<br>前進、後退、前進、後退，道路變成一條蜿蜒的蛇<br><br>• 知道，知、「道」<br>知道、「知」道、「知」、道。<br><br>（設計靈感來自匈牙利小說家 Krasznahorkai László〈Sátántangó〉）")
    ] },
  { id: "sig-richard", when: "night",
    title: ["Richard’s Signature", "Richard’s Signature"], sub: ["每杯 $380", "$380 each"],
    items: [
      sig("安和橋", "Anhe Bridge", "Sailor Jerry Spiced Rum, Jim Beam, Banana, Chestnut, Jasmine Green Tea",
        "「如果你聽到這首歌而流下眼淚，那麼請記住，感動你的不是這首歌，而是你聽著這首歌時，想到的自己的故事。」<br><br>我以熟成香蕉蘭姆酒象徵時間。成熟帶來更濃郁的香氣，也代表一切終將無法回到最初。<br><br>栗子浸漬的威士忌承接鼓聲的節奏，沉穩且厚實。茉莉綠茶則像那 30 秒的馬頭琴，花香不張揚，卻在尾韻慢慢浮現，留下一片遼闊與靜默。<br><br>希望當你喝完這杯酒，記住的不只是《安和橋》，也不是我，而是某一段曾經屬於你自己的故事。"),
      sig("魯冰花", "Wildflower", "Gin, Papaya Milk, Lemon Juice, Magnolia Hydrosol",
        "1989 年，《魯冰花》上映。電影裡的魯冰花，象徵著那些不被看見，卻依然默默綻放的生命。<br><br>「魯冰花」，也像是「路邊花」。當我再次聽見「魯冰花」時，腦中浮現的卻是另一個畫面——大熱天的十字路口，手捧著一串串白玉蘭的阿姨。<br><br>我選擇以白玉蘭作為這杯酒的核心意象。它潔白、安靜，沒有濃烈的姿態，卻總能在靠近時聞到溫柔的香氣。<br><br>我希望這杯酒不是重現電影，而是邀請大家重新看見那些一直都在的人。就像白玉蘭的香氣，不會主動吸引目光，卻值得每一次停下腳步，細細感受。"),
      sig("後世人再會", "Until the Next Life", "Brandy, Cherry liqueur, Aperol, Cranberry juice, Tabasco",
        "取自珂拉琪〈萬千花蕊慈母悲哀〉。<br><br>一個人在屋內等著「無欲轉來的人」，窗外下著雨，屋裡只有電火閃爍。歌裡反覆出現等待、尋找與思念，而那個「有血有肉的人」，最後只剩下記憶。<br><br>這杯酒以 VSOP、櫻桃、Aperol 與蔓越莓堆疊出鮮紅而甜美的伊人意象，Tabasco 藏在甜味之後留下短暫的辛辣，則是那對時代、對信仰的怒吼與怨嘆，也是那哽在喉嚨的遺憾。<br><br>讀到這裡的你，也有沒說出來的道別嗎？"),
      sig("海邊的海明威", "Hemingway on the Shore", "Rum, Passion fruit, Sea salt, Lemon, Tonic water",
        "如果《海邊的卡夫卡》寫的是一個少年在現實與夢境交界的海岸上尋找自己，那麼「海邊的海明威」，便像一名走過戰火、遠方與風暴的作家，回到海邊，回望航行過的人生。<br><br>海明威一生與海、酒、旅行和冒險相伴；他在海上追逐獵物，也在文字裡書寫孤獨、勇氣與失去。<br><br>這杯酒從他在古巴鍾愛的 Daiquiri 出發，以白色蘭姆酒延續那段記憶；小黃瓜的清冽、百香果的酸、鹽的海味與通寧水的微苦，像是將他的人生與作品揉進同一片海裡。<br><br>在海邊，他寫下孤獨、冒險與失去，也在洶湧世界裡尋找安放自己的地方。")
    ] },
  { id: "classic", when: "night", nav: ["經典", "Classic"],
    title: ["Classic Cocktail 經典調酒", "Classic Cocktail"], sub: ["每杯 $360（高濃度系列依標價）", "$360 each (Stronger series as priced)"],
    cols: [
      { title: ["伏特加", "Vodka"], items: [
        it("神風特攻隊", "KAMIKAZE", "Vodka, Cointreau, Lime juice, Syrup", "$360"),
        it("柯夢波丹", "Cosmopolitan", "Vodka, Cointreau, Cranberry Juice, Lime juice, Syrup", "$360"),
        it("鹹狗", "Salty Dog", "Vodka, Grapefruit Juice, Lime juice, Syrup", "$360"),
        it("馬德拉斯", "Madras", "Vodka, Cranberry Juice, Orange Juice, Lime juice, Syrup", "$360"),
        it("性慾沙灘", "Sex on the Beach", "Vodka, Cranberry Juice, Orange Juice, Lime juice, Syrup", "$360") ] },
      { title: ["琴酒", "Gin"], items: [
        it("馬丁尼", "Martini", "Gin, Dry Vermouth", "$360"),
        it("琴蕾", "Gimlet", "Gin, Lime juice, Syrup", "$360"),
        it("琴費士", "Gin Fizz", "Gin, Lime juice, Syrup, Sparkling Water", "$360"),
        it("雪白佳人", "White Lady", "Gin, Lime juice, Syrup, Cointreau", "$360"),
        it("尼格羅尼", "Negroni", "Gin, Campari, Rosso Vermouth", "$360"),
        it("飛行", "Aviation", "Gin, Violet liqueur, Maraschino, Lime Juice", "$360") ] },
      { title: ["蘭姆酒", "Rum"], items: [
        it("戴綺麗", "Daiquiri", "Rum, Lime juice, Syrup", "$360"),
        it("莫吉多", "Mojito", "Rum, Mint, Lime juice, Syrup, Sparkling Water, Dark Rum", "$360"),
        it("邁泰", "Mai Tai", "Rum, Pineapple Juice, Lime juice, Syrup, Amaretto Liqueur", "$360"),
        it("椰林風情", "Piña Colada", "Rum, Pineapple Juice, Malibu, Lime juice, Syrup, Orange Juice, Milk", "$360") ] },
      { title: ["龍舌蘭", "Tequila"], items: [
        it("龍舌蘭日出", "Tequila Sunrise", "Tequila, Orange Juice, Grenadine Syrup", "$360"),
        it("瑪格麗特", "Margarita", "Tequila, Cointreau, Lime juice, Syrup", "$360"),
        it("迪亞布羅", "El Diablo", "Tequila, Cassis Liqueur, Lime juice, Syrup, Ginger Ale", "$360"),
        it("破冰船", "Ice Breaker", "Tequila, Cointreau, Grapefruit Juice, Lime Juice, Syrup", "$360") ] },
      { title: ["威士忌", "Whisky"], items: [
        it("老式情懷", "Old Fashion", "Bourbon Whisky, Orange Bitter, Syrup", "$360"),
        it("威士忌酸酒", "Whisky Sour", "Whisky, Lime juice, Syrup", "$360"),
        it("盤尼西林", "Penicillin", "Whisky, Talisker, Lime juice, Honey, Ginger", "$360"),
        it("薄荷茱莉普", "Mint Julep", "Whisky, Mint, Lime juice, Syrup", "$360") ] },
      { title: ["白蘭地", "Brandy"], items: [
        it("側車", "Side Car", "Brandy, Cointreau, Lime Juice", "$360"),
        it("老廣場", "Vieux Carré", "Brandy, Whisky, Benedictine, Rosso Vermouth, Bitter, Orange Bitter", "$360") ] },
      { title: ["高濃度", "Stronger"], items: [
        it("長島冰茶", "Long Island Ice Tea", "Vodka, Gin, Rum, Tequila, Whisky, Lime Juice, Syrup, Coke", "$380"),
        it("東京冰茶", "Tokyo Ice Tea", "Vodka, Gin, Rum, Tequila, Whisky, Midori, Lime Juice, Syrup, Sprite", "$380"),
        it("再見渾蛋", "Adios MXXther FXXker", "Vodka, Gin, Rum, Tequila, Whisky, Blue Curacao, Lime Juice, Syrup, Sprite", "$380"),
        it("野格炸彈", "Jägermeister Bomb", "Jägermeister, Red Bull", "$360") ] }
    ] },
  { id: "custom", when: "night", nav: ["客製", "Custom"],
    title: ["客製調酒與無酒精特調", "Custom Cocktail & Mocktail"],
    items: [
      { name: ["客製調酒", "Custom Cocktail"], price: "$380",
        desc: ["選擇喜歡的基酒（Vodka, Gin, Rum, Tequila, Whisky, Brandy）<br>選擇想要的風味走向（花、果、草、木、茶）<br>選擇是否需要氣泡感<br>口味上的偏好（酸、甜、苦、鹹、鮮、油脂）",
               "Choose your base spirit (Vodka, Gin, Rum, Tequila, Whisky, Brandy)<br>Choose a flavor direction (floral, fruity, herbal, woody, tea)<br>Choose whether you want it sparkling<br>Taste preferences (sour, sweet, bitter, salty, umami, rich)"] },
      { name: ["無酒精特調", "Mocktail"], price: "$320",
        desc: ["選擇想要的風味走向（花、果、草、木、茶）<br>選擇是否需要氣泡感<br>口味上的偏好（酸、甜、苦、鹹、鮮）<br>您的方向越具體，吧檯人員越容易達成您的要求（範例：楊枝甘露、蔓越莓風味汽水…等）",
               "Choose a flavor direction (floral, fruity, herbal, woody, tea)<br>Choose whether you want it sparkling<br>Taste preferences (sour, sweet, bitter, salty, umami)<br>The more specific your request, the easier it is for our bartender (e.g. mango pomelo sago, cranberry soda)"] }
    ],
    note: ["客製化系列產品不接受退杯，點單前請詳述需求。若有對任何原物料過敏，請主動告知服務人員。",
           "Custom drinks cannot be returned, so please describe what you like when ordering. If you have any allergies, please tell our staff."] },
  { id: "beer", when: "night", nav: ["啤酒", "Beer"],
    title: ["Beer & Shot", "Beer & Shot"],
    items: [
      it("柏克金拉格啤酒", "Buckskin Helles Lager", "", "$180"),
      it("單杯 Shot", "Single Shot", "Vodka, Gin, Rum, Tequila, Whisky", "$100"),
      it("Shot 六入組", "6-Shot Flight", "Vodka, Gin, Rum, Tequila, Whisky", "$500"),
      it("特調單杯 Shot", "Special Shot", "", "$150"),
      it("特調九宮格", "Specialty Shot Flight", "", "$1000")
    ] },
  { id: "stuff", when: "night", nav: ["餐點", "Food"],
    title: ["Stuff 餐點", "Stuff"],
    items: [
      fd("9 吋披薩起司四重奏", "9\" Four Cheese Quartet Pizza", "$360", "嚴選四款風味各異的精緻起司，於現烤金黃酥脆的餅皮上完美交融。濃郁香醇、層次豐富，每一口都是優雅迷人的奶香饗宴。"),
      fd("煙燻鴨胸盤", "Smoked Duck Breast Platter", "$390", "嚴選鴨胸以櫻桃木慢火煙燻，鎖住飽滿肉汁與迷人燻香。外皮香脆、肉質鮮嫩，薄切堆疊出的細緻油花與紅潤肉色，整塊鴨胸份量的大滿足與美味，是本店必點招牌菜！"),
      fd("墨西哥玉米片", "Loaded Nachos", "$280", "金黃酥脆的香烤玉米片，鋪滿濃郁牽絲的融化起司與酸辣墨西哥辣椒。以新鮮特製莎莎醬，酸甜爽口、卡滋脆響，是搭配各式調酒與啤酒的最佳下酒經典。"),
      fd("焗烤洋菇佐香酥吐司", "Gratinated Mushrooms with Toasted Bread", "$220", "鮮美多汁的精選洋菇裹覆特製濃郁奶香，覆上起司焗烤至金黃牽絲。搭配烤得外酥內軟的香醇吐司，吸飽精華醬汁一同入口，滿溢濃郁溫潤的迷人風味，是極具儀式感的經典菜色，無論是搭配各式調酒或作為開胃菜都非常適宜。"),
      fd("鮮蝦時蔬冷盤", "Shrimp and Vegetable Cold Platter", "$200", "精選彈牙鮮甜的特級白蝦，搭配季節時蔬。佐以特製的清爽醬汁，口感豐富層次多樣，低脂高蛋白，是一道兼具美味與健康的清爽開胃首選。"),
      fd("酥炸金黃脆薯", "Crispy Golden Fries", "$220", "嚴選優質馬鈴薯，高溫油炸至外層金黃酥脆、內裡綿密鬆軟。趁熱灑上薄鹽與黑胡椒、義式香料提味，單吃鹹香涮嘴，搭配各式沾醬更是過癮，是聚會與微醺時刻的經典選擇。"),
      fd("炸物拼盤", "Fried Snack Platter", "$320", "金黃酥脆的薯條，椒麻香酥的雞塊，以及不可或缺的起司條，不容錯過的炸物大滿足！"),
      fd("煙燻鴨胸黃金吐司佐香草醬", "Duck Breast with Herb Sauce and Toast", "$80", "濃郁的煙燻鴨胸配上秘製的香草醬，再結合烤得金黃酥脆的金黃吐司，一口份量剛剛好，忍不住一份一份的吃下去。"),
      fd("番茄海鮮湯", "Tomato Seafood Chowder", "$120", "熟成番茄與多種義式香草慢火不加水熬煮數小時，酸甜濃郁的湯頭完美吸收了蝦貝的自然鮮甜，最後綴上清香九層塔與黑胡椒提味。每一口都能嚐到貝類的鮮美與番茄的溫暖風味，搭配其他餐點更令人意猶未盡。"),
      fd("薑絲蛤蜊湯", "Clam Soup with Ginger Strips", "$120", "嚴選飽滿的新鮮蛤蜊，搭配細切嫩薑絲與清香九層塔慢火燉煮。溫暖順口且鮮味十足，非常推薦在酒酣耳熱後來一碗作為今日完美的收尾。")
    ],
    note: ["圖片僅供示意，手工製作會有些微差異。部分產品可能含有過敏原，點餐前請向服務人員確認。餐點無法客製化（例：無法提供無鹽薯條、墨西哥玉米片不要墨西哥…等要求）。",
           "Photos are for reference only; handmade dishes may vary slightly. Some dishes may contain allergens, so please check with our staff before ordering. Dishes cannot be customized (e.g. no-salt fries, or nachos without jalapeño)."] },
  { id: "skewer", when: "night", nav: ["串燒", "Skewers"],
    title: ["Bamboo × 淺嚐串燒", "Bamboo × Skewers"],
    items: [
      fd("酒客肉類拼盤", "The Drinker's Meat Board", "$500", "牛肉剝皮辣椒、牛肋條、豬肉蔥、三層豬、雞翅、三角軟骨、櫛瓜、豆干"),
      fd("深夜下酒拼盤", "Late-Night Bites Platter", "$420", "牛肉剝皮辣椒、牛肋條、雞皮、雞心、雞腿肉、雞翅、豆皮、甜不辣"),
      fd("微醺小酌拼盤", "Tipsy Tasting Platter", "$380", "櫛瓜、四季豆、糯米腸、花枝丸、豆皮、百頁豆腐、甜不辣、豆干")
    ],
    note: ["部分產品可能含有過敏原，點餐前請確認內容物。餐點無法客製化。圖片僅供示意，依現場實物為準。",
           "Some items may contain allergens, so please check the ingredients before ordering. Dishes cannot be customized. Photos are for reference only."] }
];
