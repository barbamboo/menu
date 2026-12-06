// API 網址在 ../reserve/config.js
const ST = {pending: "待轉帳", reported: "待核對", paid: "已確認"};
const $ = id => document.getElementById(id);
async function call(b) {
  const r = await fetch(API + "/admin", {method: "POST", headers: {"content-type": "application/json", "x-admin-secret": $("pw").value}, body: JSON.stringify(b)});
  const j = await r.json(); if (!r.ok) throw new Error(j.error || "錯誤"); return j;
}
function cell(tr, t) { const td = document.createElement("td"); td.textContent = t; tr.appendChild(td); return td; }
function btn(td, t, fn) { const b = document.createElement("button"); b.textContent = t; b.onclick = fn; td.appendChild(b); }
async function load() {
  $("msg").textContent = "";
  try {
    const {rows} = await call({action: "list"}); $("tb").replaceChildren();
    for (const r of rows) {
      const tr = document.createElement("tr");
      cell(tr, r.date); cell(tr, r.time); cell(tr, r.party); cell(tr, r.name + " / " + r.phone); cell(tr, "$" + r.deposit); cell(tr, r.code); cell(tr, r.last5 || "");
      cell(tr, ST[r.status] || r.status).className = r.status;
      const a = document.createElement("td");
      if (r.status !== "paid") btn(a, "確認收款", async () => { await call({action: "confirm", id: r.id}); load(); });
      btn(a, "取消", async () => { if (confirm("確定取消這筆訂位？")) { await call({action: "cancel", id: r.id}); load(); } });
      tr.appendChild(a); $("tb").appendChild(tr);
    }
  } catch (e) { $("msg").textContent = e.message; }
}
$("load").onclick = load;
