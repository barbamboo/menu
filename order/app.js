const $ = id => document.getElementById(id);
const allowedSections = MENU.filter(s => ["coffee","tea","food"].includes(s.id));
const products = [];
for (const section of allowedSections) {
  const groups = section.cols ? section.cols.map(c=>({title:c.title[0],items:c.items})) : [{title:section.title[0],items:section.items}];
  for (const group of groups) for (const item of group.items) {
    if (!item.price || item.soon || /[–—-]/.test(String(item.price))) continue;
    const price = Number((String(item.price).match(/[0-9]+/)||[])[0]);
    if (!Number.isFinite(price) || price<=0) continue;
    products.push({id:`${section.id}-${products.length}`,section:section.id,name:item.name[0],en:item.name[1],price,desc:(item.desc||[""])[0]});
  }
}
const cart = new Map();
const money = n => "$"+n.toLocaleString("zh-TW");
function renderProducts(){
  const host=$("products");host.replaceChildren();
  for(const sec of allowedSections){const heading=document.createElement("h2");heading.textContent=sec.title[0];host.append(heading);
    products.filter(p=>p.section===sec.id).forEach(p=>{const row=document.createElement("article");row.className="product";const info=document.createElement("div");const h=document.createElement("h3");h.textContent=p.name;const d=document.createElement("p");d.textContent=p.desc.replace(/<br\s*\/?\s*>/gi,"／");info.append(h,d);const side=document.createElement("div");side.className="qty";const price=document.createElement("span");price.className="price";price.textContent=money(p.price);const add=document.createElement("button");add.type="button";add.textContent="加入";add.onclick=()=>{cart.set(p.id,(cart.get(p.id)||0)+1);renderCart()};side.append(price,add);row.append(info,side);host.append(row)});
  }
}
function renderCart(){const host=$("cart-items");host.replaceChildren();let total=0;if(!cart.size){const p=document.createElement("p");p.className="muted";p.textContent="尚未選擇品項";host.append(p)}
 for(const [id,qty] of cart){const p=products.find(x=>x.id===id);total+=p.id==="food-8"?(Math.floor(qty/2)*200+(qty%2)*120):p.price*qty;const row=document.createElement("div");row.className="cart-item";const name=document.createElement("span");name.textContent=`${p.name} × ${qty}`;const controls=document.createElement("div");controls.className="qty";const minus=document.createElement("button");minus.type="button";minus.textContent="−";minus.onclick=()=>{qty<=1?cart.delete(id):cart.set(id,qty-1);renderCart()};const plus=document.createElement("button");plus.type="button";plus.textContent="＋";plus.onclick=()=>{cart.set(id,qty+1);renderCart()};const sub=document.createElement("span");sub.textContent=money(p.id==="food-8"?(Math.floor(qty/2)*200+(qty%2)*120):p.price*qty);controls.append(minus,plus,sub);row.append(name,controls);host.append(row)}$("total").textContent=money(total)}
$("checkout").addEventListener("submit",async e=>{e.preventDefault();if(!cart.size){$("status").textContent="請先選擇餐點。";return}const f=new FormData(e.currentTarget);const payload={name:String(f.get("name")).trim(),phone:String(f.get("phone")).trim(),fulfillment:f.get("fulfillment"),table_no:String(f.get("table_no")||"").trim(),note:String(f.get("note")||"").trim(),items:[...cart].map(([id,quantity])=>({id,quantity}))};if(payload.fulfillment==="dinein"&&!payload.table_no){$("status").textContent="內用請填寫桌號。";return}const btn=$("submit");btn.disabled=true;btn.textContent="送出中…";$("status").textContent="";try{const r=await fetch(ORDER_API+"/orders",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});const j=await r.json();if(!r.ok)throw new Error(j.error||"送單失敗");$("status").textContent=`訂單已送出，編號 ${j.order_no}。請等候店員確認，現場結帳。`;cart.clear();renderCart();e.currentTarget.reset()}catch(err){$("status").textContent=err.message+"（請聯絡店員確認，避免重複送單。）"}finally{btn.disabled=false;btn.textContent="送出訂單"}});
renderProducts();renderCart();
