// API 網址與設定在 ../reserve/config.js
const $ = id => document.getElementById(id);
const ST = {pending: "待付款", reported: "待核對", paid: "已確認", cancelled: "已取消"};
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const mins = t => { const [h, m] = t.slice(0, 5).split(":").map(Number); return h * 60 + m + (h < 6 ? 1440 : 0); };
async function call(b) {
  const r = await fetch(API + "/admin", {method: "POST", headers: {"content-type": "application/json", "x-admin-secret": $("pw").value}, body: JSON.stringify(b)});
  const j = await r.json(); if (!r.ok) throw new Error(j.error || "錯誤"); return j;
}
function cell(tr, t) { const td = document.createElement("td"); td.textContent = t; tr.appendChild(td); return td; }
function btn(td, t, fn) { const b = document.createElement("button"); b.textContent = t; b.onclick = fn; td.appendChild(b); }
function card(label, value) {
  const d = document.createElement("div"); d.className = "card";
  const b = document.createElement("b"); b.textContent = value; const s = document.createElement("span"); s.textContent = label;
  d.append(b, s); $("cards").appendChild(d);
}
async function load() {
  $("msg").textContent = "";
  try {
    const d = $("d").value || today(); $("d").value = d;
    const {rows} = await call({action: "list", from: d, to: d});
    rows.sort((a, b) => mins(a.time) - mins(b.time));

    $("cards").replaceChildren();
    card("訂位組數", rows.length); card("總人數", rows.reduce((s, r) => s + r.party, 0));
    card("已收訂金", "$" + rows.filter(r => r.status === "paid").reduce((s, r) => s + r.deposit, 0));
    card("待處理", rows.filter(r => r.status !== "paid").length);

    const by = new Map();
    for (const r of rows) { const h = r.time.slice(0, 2), o = by.get(h) || {g: 0, p: 0, ok: 0, td: 0};
      o.g++; o.p += r.party; if (r.status === "paid") o.ok++; else o.td++; by.set(h, o); }
    $("stat").replaceChildren();
    for (const [h, o] of by) { const tr = document.createElement("tr");
      cell(tr, `${h}:00–${h}:59` + (+h < 6 ? "（隔日）" : "")); cell(tr, o.g); cell(tr, o.p); cell(tr, o.ok); cell(tr, o.td); $("stat").appendChild(tr); }

    $("tb").replaceChildren();
    if (!rows.length) { const tr = document.createElement("tr"); const td = cell(tr, "這天沒有訂位"); td.colSpan = 9; $("tb").appendChild(tr); $("stat").appendChild(tr.cloneNode(true)); }
    for (const r of rows) {
      const tr = document.createElement("tr");
      cell(tr, r.time); cell(tr, r.party); cell(tr, r.name + " / " + r.phone); cell(tr, "$" + r.deposit); cell(tr, r.code);
      cell(tr, r.pay_method === "card" ? "刷卡" : "轉帳"); cell(tr, r.last5 || "");
      cell(tr, ST[r.status] || r.status).className = r.status;
      const a = document.createElement("td");
      if (r.status !== "paid") btn(a, "確認收款", async () => { try { await call({action: "confirm", id: r.id}); load(); } catch (e) { $("msg").textContent = e.message; } });
      btn(a, "取消", async () => { if (confirm("確定取消這筆訂位？")) { try { await call({action: "cancel", id: r.id}); load(); } catch (e) { $("msg").textContent = e.message; } } });
      tr.appendChild(a); $("tb").appendChild(tr);
    }
  } catch (e) { $("msg").textContent = e.message; }
}
$("d").value = today();
$("load").onclick = load; $("d").onchange = load;

// 匯出全部訂位（含已取消）為 CSV，Excel 可直接開啟
$("csv").onclick = async () => {
  try {
    const {rows} = await call({action: "list", all: true});
    const head = ["日期", "時間", "人數", "姓名", "電話", "Email", "訂金", "訂金編號", "付款方式", "綠界交易編號", "後五碼", "狀態", "建立時間"];
    const f = v => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const lines = [head.map(f).join(",")].concat(rows.map(r => [r.date, r.time, r.party, r.name, r.phone, r.email, r.deposit, r.code,
      r.pay_method === "card" ? "刷卡" : "轉帳", r.trade_no, r.last5, ST[r.status] || r.status, r.created_at].map(f).join(",")));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + lines.join("\r\n")], {type: "text/csv;charset=utf-8"}));
    a.download = "bamboo-reservations-" + today() + ".csv"; a.click(); URL.revokeObjectURL(a.href);
  } catch (e) { $("msg").textContent = e.message; }
};

// ---- 公休日設定 ----
let CL = {weekdays: [], dates: []};
const WD = ["日", "一", "二", "三", "四", "五", "六"];
function renderCl() {
  $("wds").replaceChildren();
  WD.forEach((n, i) => {
    const l = document.createElement("label"); l.className = "chk";
    const c = document.createElement("input"); c.type = "checkbox"; c.checked = CL.weekdays.includes(i);
    c.onchange = () => { CL.weekdays = c.checked ? [...CL.weekdays, i] : CL.weekdays.filter(x => x !== i); };
    l.append(c, " 週" + n); $("wds").appendChild(l);
  });
  $("cdl").replaceChildren();
  CL.dates.slice().sort().forEach(d => {
    const s = document.createElement("span"); s.className = "tag"; s.textContent = d + " ✕"; s.title = "移除";
    s.onclick = () => { CL.dates = CL.dates.filter(x => x !== d); renderCl(); }; $("cdl").appendChild(s);
  });
}
fetch(API + "/config").then(r => r.json()).then(j => { CL = {weekdays: j.weekdays || [], dates: j.dates || []}; renderCl(); }).catch(() => renderCl());
$("cdAdd").onclick = () => { const v = $("cd").value; if (v && !CL.dates.includes(v)) { CL.dates.push(v); renderCl(); } };
$("cSave").onclick = async () => {
  try { await call({action: "setClosures", weekdays: CL.weekdays, dates: CL.dates}); $("msg").textContent = "公休設定已儲存（需要先輸入後台密碼）"; $("msg").style.color = "#2d6a3e"; }
  catch (e) { $("msg").textContent = e.message; $("msg").style.color = ""; }
};

// 寄一封測試信到 OWNER_EMAIL，確認寄信設定正確
$("mailTest").onclick = async () => {
  try { await call({action: "testMail"}); $("msg").textContent = "測試信已寄出，請查收（也看一下垃圾信匣）"; $("msg").style.color = "#2d6a3e"; }
  catch (e) { $("msg").textContent = e.message; $("msg").style.color = ""; }
};

// ---- 輕食與甜點品項管理（同步到首頁菜單與白天線上點餐）----
const CAT = {food: "輕食", dessert: "甜點"}, MST = {on: "供應中", soldout: "售完", soon: "即將推出", hidden: "隱藏"};
function fld(tr, el) { const td = document.createElement("td"); td.appendChild(el); tr.appendChild(td); return el; }
function inp(v, type, w) { const i = document.createElement("input"); i.type = type || "text"; i.value = v ?? ""; if (w) i.style.width = w; return i; }
function sel(map, v) { const s = document.createElement("select"); for (const k in map) { const o = document.createElement("option"); o.value = k; o.textContent = map[k]; s.appendChild(o); } s.value = v; return s; }
function itemRow(m) {
  const tr = document.createElement("tr");
  const cat = fld(tr, sel(CAT, m.category)), zh = fld(tr, inp(m.name_zh, "text", "11em")), en = fld(tr, inp(m.name_en, "text", "11em")),
    dz = fld(tr, inp(m.desc_zh, "text", "11em")), de = fld(tr, inp(m.desc_en, "text", "11em")),
    price = fld(tr, inp(m.price, "number", "5em")), st = fld(tr, sel(MST, m.status)), sort = fld(tr, inp(m.sort, "number", "4em"));
  const td = document.createElement("td");
  btn(td, "儲存", async () => {
    try {
      const r = await call({action: "menuSave", item: {id: m.id, category: cat.value, name_zh: zh.value, name_en: en.value, desc_zh: dz.value, desc_en: de.value, price: price.value, status: st.value, sort: sort.value}});
      m.id = r.id; $("msg").textContent = "已儲存：" + zh.value; $("msg").style.color = "#2d6a3e";
    } catch (e) { $("msg").textContent = e.message; $("msg").style.color = ""; }
  });
  btn(td, "刪除", async () => {
    if (!confirm("確定刪除「" + (zh.value || "此品項") + "」？")) return;
    try { if (m.id) await call({action: "menuDelete", id: m.id}); tr.remove(); } catch (e) { $("msg").textContent = e.message; $("msg").style.color = ""; }
  });
  tr.appendChild(td); return tr;
}
async function loadItems() {
  try { const {items} = await call({action: "menuList"}); $("mi").replaceChildren(); items.forEach(m => $("mi").appendChild(itemRow(m))); }
  catch (e) { $("msg").textContent = e.message; $("msg").style.color = ""; }
}
$("miLoad").onclick = loadItems;
$("miAdd").onclick = () => $("mi").appendChild(itemRow({category: "food", name_zh: "", name_en: "", desc_zh: "", desc_en: "", price: 0, status: "on", sort: 99}));
$("load").addEventListener("click", loadItems);
