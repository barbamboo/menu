const $ = id => document.getElementById(id);
const i18n = {
  zh:{hours:'DAYTIME ORDER · 12:00–19:00',pageTitle:'白天線上點餐',introText:'白天飲品、輕食與甜點皆可點選，包含蛋糕、鬆餅及捲餅。夜間酒精飲品不開放線上點餐。',map:'前往 Bamboo｜Google Maps ↗',cartTitle:'您的餐點',emptyCart:'尚未選擇品項',total:'總計',name:'姓名',phone:'聯絡電話',pickupTime:'預計取餐時間',fulfillment:'取餐方式',dinein:'內用',takeaway:'外帶',table:'桌號（內用請填）',note:'備註',submit:'送出訂單',fine:'送出後由店員確認接單；此版本不收線上付款，請於現場結帳。若系統尚未完成後端設定，訂單不會成立。',footer:'竹影之間，留一段好好吃飯的時間。',back:'返回 Bamboo 菜單',add:'加入',empty:'尚未選擇品項',choose:'請先選擇餐點。',tableRequired:'內用請填寫桌號。',sending:'送出中…',sent:'訂單已送出，編號',wait:'。請等候店員確認，現場結帳。',error:'送單失敗',contact:'請聯絡店員確認，避免重複送單。'},
  en:{hours:'DAYTIME ORDER · 12:00–19:00',pageTitle:'Daytime Online Ordering',introText:'Order daytime drinks, light bites and desserts, including cakes, waffles and wraps. Alcoholic drinks are not available for online ordering.',map:'Find Bamboo｜Google Maps ↗',cartTitle:'Your Order',emptyCart:'No items selected yet',total:'Total',name:'Name',phone:'Phone Number',pickupTime:'Pickup Time',fulfillment:'Order Type',dinein:'Dine-in',takeaway:'Takeaway',table:'Table Number (required for dine-in)',note:'Notes',submit:'Place Order',fine:'Your order will be confirmed by our staff. Online payment is not available; please pay at the venue. Orders cannot be placed until the backend is configured.',footer:'A quiet moment to enjoy good food among the bamboo.',back:'Back to Bamboo Menu',add:'Add',empty:'No items selected yet',choose:'Please select at least one item.',tableRequired:'Please enter your table number for dine-in.',sending:'Submitting…',sent:'Order submitted. Order No.',wait:'. Please wait for staff confirmation and pay at the venue.',error:'Order submission failed',contact:' Please contact our staff to avoid duplicate orders.'}
};
let lang = localStorage.getItem('bamboo-order-lang') || 'zh';
const allowedSections = MENU.filter(s => ['coffee','tea','food'].includes(s.id));
const products = [];
let foodIdCounter = 6;
for (const section of allowedSections) {
  const groups = section.cols ? section.cols : [{title:section.title,items:section.items}];
  for (const group of groups) for (const item of group.items) {
    if (item.soon) continue;
    if (item.name[0] === '生乳酪蛋糕') {
      products.push({id:'raw-cheesecake-earl',section:section.id,groupIndex:1,name:['生乳酪蛋糕（伯爵）','Earl Grey Cheesecake'],price:140,desc:['伯爵風味','Earl Grey']});
      products.push({id:'raw-cheesecake-oreo',section:section.id,groupIndex:1,name:['生乳酪蛋糕（Oreo）','Oreo Cheesecake'],price:130,desc:['Oreo 風味','Oreo']});
      foodIdCounter++;
      continue;
    }
    const priceText=String(item.price||'');
    const match=priceText.match(/[0-9]+/);
    if(!match) continue;
    const productId=section.id==='food'?`food-${foodIdCounter++}`:`${section.id}-${products.length}`;
    products.push({id:productId,section:section.id,groupIndex:section.cols?groups.indexOf(group):0,name:item.name,price:Number(match[0]),desc:item.desc||['','']});
  }
}
const cart = new Map();
const money = n => '$'+n.toLocaleString('zh-TW');
const t = key => i18n[lang][key];
function applyLanguage(){
  document.documentElement.lang=lang==='zh'?'zh-Hant':'en';document.body.dataset.l=lang;
  document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;if(t(key))el.textContent=t(key)});
  document.querySelectorAll('[data-placeholder-zh]').forEach(el=>el.placeholder=lang==='zh'?el.dataset.placeholderZh:el.dataset.placeholderEn);
  $('lang-toggle').textContent=lang==='zh'?'EN':'中文';
  const table=$('table-no'); if(table){table.querySelector('option[value=""]').textContent=lang==='zh'?'請選擇桌號':'Select a table'; table.querySelectorAll('optgroup').forEach(g=>g.label=lang==='zh'?(g.label==='B'?'B 區':'A 區'):(g.label==='B'?'Section B':'Section A'));}$('lang-toggle').setAttribute('aria-label',lang==='zh'?'Switch to English':'切換為中文');
  renderProducts();renderCart();
}
$('lang-toggle').addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';localStorage.setItem('bamboo-order-lang',lang);applyLanguage()});
function renderProducts(){
  const host=$('products');host.replaceChildren();
  for(const sec of allowedSections){
    if(sec.title){const heading=document.createElement('h2');heading.textContent=sec.title[lang==='zh'?0:1];host.append(heading)}
    const groups=sec.cols||[{title:sec.title,items:[]}];
    groups.forEach((group,gi)=>{
      if(sec.cols){const sub=document.createElement('h3');sub.className='product-group-title';sub.textContent=group.title[lang==='zh'?0:1];host.append(sub)}
      products.filter(p=>p.section===sec.id&&p.groupIndex===gi).forEach(p=>{
        const row=document.createElement('article');row.className='product';const info=document.createElement('div');const h=document.createElement('h3');h.textContent=p.name[lang==='zh'?0:1];const d=document.createElement('p');d.textContent=(p.desc[lang==='zh'?0:1]||'').replace(/<br\s*\/?\s*>/gi,' / ');info.append(h,d);const side=document.createElement('div');side.className='qty';const price=document.createElement('span');price.className='price';price.textContent=money(p.price);const add=document.createElement('button');add.type='button';add.textContent=t('add');add.onclick=()=>{cart.set(p.id,(cart.get(p.id)||0)+1);renderCart()};if(p.soldout||p.soon){const tag=document.createElement('span');tag.className='muted';tag.textContent=p.soon?(lang==='zh'?'即將推出':'Coming soon'):(lang==='zh'?'售完':'Sold out');side.append(price,tag)}else side.append(price,add);row.append(info,side);host.append(row);
      });
    });
  }
}
function lineTotal(p,qty){return p.price*qty}
function renderCart(){const host=$('cart-items');host.replaceChildren();let total=0;if(!cart.size){const p=document.createElement('p');p.className='muted';p.textContent=t('emptyCart');host.append(p)}
 for(const [id,qty] of cart){const p=products.find(x=>x.id===id);const amount=lineTotal(p,qty);total+=amount;const row=document.createElement('div');row.className='cart-item';const name=document.createElement('span');name.textContent=`${p.name[lang==='zh'?0:1]} × ${qty}`;const controls=document.createElement('div');controls.className='qty';const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.onclick=()=>{qty<=1?cart.delete(id):cart.set(id,qty-1);renderCart()};const plus=document.createElement('button');plus.type='button';plus.textContent='＋';plus.onclick=()=>{cart.set(id,qty+1);renderCart()};const sub=document.createElement('span');sub.textContent=money(amount);controls.append(minus,plus,sub);row.append(name,controls);host.append(row)}$('total').textContent=money(total)}
$('checkout').addEventListener('submit',async e=>{e.preventDefault();const form = e.currentTarget;if(!cart.size){$('status').textContent=t('choose');return}const f=new FormData(e.currentTarget);const payload={name:String(f.get('name')).trim(),phone:String(f.get('phone')).trim(),pickup_time:String(f.get('pickup_time')||''),fulfillment:f.get('fulfillment'),table_no:String(f.get('table_no')||'').trim(),note:String(f.get('note')||'').trim(),items:[...cart].map(([id,quantity])=>({id,quantity}))};if(payload.fulfillment==='dinein'&&!['B1','B2','B3','B4','B5','B6','B7','A1','A2','A3','A4'].includes(payload.table_no)){$('status').textContent=t('tableRequired');return}const btn=$('submit');btn.disabled=true;btn.textContent=t('sending');$('status').textContent='';try{const r=await fetch(ORDER_API+'/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const j=await r.json();if(!r.ok)throw new Error(j.error||t('error'));$('status').textContent=`${t('sent')} ${j.order_no}${t('wait')}`;cart.clear();renderCart();if(form && typeof form.reset==='function') form.reset()}catch(err){$('status').textContent=err.message+`（${t('contact')}）`}finally{btn.disabled=false;btn.textContent=t('submit')}});
applyLanguage();
// 輕食與甜點：優先用後台品項；讀不到就維持上面由菜單資料產生的預設清單
async function loadDbFood(){
  try{
    const r=await fetch(ORDER_API+'/menu-items',{cache:'no-store'}),j=await r.json();
    if(!r.ok||!Array.isArray(j.items)||!j.items.length)return;
    for(let i=products.length-1;i>=0;i--)if(products[i].section==='food')products.splice(i,1);
    for(const m of j.items){if(m.status==='hidden')continue;products.push({id:m.id,section:'food',groupIndex:m.category==='dessert'?1:0,name:[m.name_zh,m.name_en||m.name_zh],price:m.price,desc:[m.desc_zh||'',m.desc_en||m.desc_zh||''],soldout:m.status==='soldout',soon:m.status==='soon'})}
    for(const id of [...cart.keys()])if(!products.some(p=>p.id===id))cart.delete(id);
    renderProducts();renderCart();
  }catch(e){}
}
loadDbFood();
