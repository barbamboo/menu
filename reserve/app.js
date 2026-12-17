const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m + (h < 6 ? 1440 : 0); };
const slots = []; for (const [, a, b] of SHIFTS) for (let x = mins(a); x <= mins(b); x += STEP) slots.push(x);
const hourOf = x => Math.floor(x / 60) % 24;
const HDR = { "content-type": "application/json" };
const err = m => $("msg").textContent = m || "";

// ---- iPhone 時鐘風格滾輪 ----
const H = 40;
function Wheel(el, onChange) {
  let vals = [], idx = 0, tm;
  const mark = () => [...el.children].forEach((c, i) => c.classList.toggle("on", i === idx));
  const go = i => el.scrollTo({top: Math.max(0, Math.min(vals.length - 1, i)) * H, behavior: "smooth"});
  el.addEventListener("scroll", () => { clearTimeout(tm); tm = setTimeout(() => {
    const i = Math.max(0, Math.min(vals.length - 1, Math.round(el.scrollTop / H)));
    if (i !== idx) { idx = i; mark(); if (onChange) onChange(); } }, 90); });
  el.addEventListener("click", e => { if (e.target.dataset.k != null) go(+e.target.dataset.k); });
  el.addEventListener("keydown", e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); go(idx + (e.key === "ArrowDown" ? 1 : -1)); } });
  return {
    set(items, sel) { vals = items.map(i => i.v); el.innerHTML = items.map((i, k) => `<div class="wi" data-k="${k}">${i.l}</div>`).join("");
      idx = Math.max(0, vals.indexOf(sel)); el.scrollTop = idx * H; mark(); },
    get: () => vals[idx]
  };
}
const upd = () => { $("dep").textContent = PER_PERSON ? `訂金每位 $${PER_PERSON}，${wP.get()} 位共 $${FLAT + PER_PERSON * wP.get()}，到店消費時全額折抵。` : `訂金 $${FLAT}，到店消費時全額折抵。`;
  $("pick").textContent = `${wP.get()} 位　${pad(wH.get())}:${pad(wM.get())}${wH.get() < 6 ? "（隔日凌晨）" : ""}`; };
const wP = Wheel($("wP"), upd), wM = Wheel($("wM"), upd);
const wH = Wheel($("wH"), () => { fillMin(); upd(); });
function fillMin() {
  const h = wH.get(), cur = wM.get(), ms = slots.filter(x => hourOf(x) === h).map(x => x % 60);
  wM.set(ms.map(m => ({v: m, l: pad(m)})), ms.includes(cur) ? cur : ms[0]);
}
wP.set(Array.from({length: MAX_PARTY}, (_, i) => ({v: i + 1, l: String(i + 1)})), 2);
wH.set([...new Set(slots.map(hourOf))].map(h => ({v: h, l: (h < 6 ? "隔日 " : "") + pad(h)})), 19);
$("bankTop").textContent = BANK;
fillMin(); upd();

// ---- 日曆：公休日與過去的日期不能點選 ----
let closed = {weekdays: [CLOSED_WEEKDAY], dates: []};   // 預設值；實際公休日在後台設定，會從 /config 讀進來
const todayStr = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const ty = +todayStr.slice(0, 4), tm = +todayStr.slice(5, 7) - 1;
let vy = ty, vm = tm;
const isClosed = s => closed.weekdays.includes(new Date(s + "T00:00:00Z").getUTCDay()) || closed.dates.includes(s);
function renderCal() {
  const first = new Date(Date.UTC(vy, vm, 1)).getUTCDay(), n = new Date(Date.UTC(vy, vm + 1, 0)).getUTCDate(), cur = vy * 12 + vm, base = ty * 12 + tm;
  let h = `<div class="calh"><button type="button" data-nav="-1" ${cur <= base ? "disabled" : ""} aria-label="上個月">‹</button><b>${vy} 年 ${vm + 1} 月</b><button type="button" data-nav="1" ${cur >= base + 5 ? "disabled" : ""} aria-label="下個月">›</button></div><div class="calg">` +
    ["日", "一", "二", "三", "四", "五", "六"].map(w => `<span class="wd">${w}</span>`).join("") + "<span></span>".repeat(first);
  for (let d = 1; d <= n; d++) {
    const s = `${vy}-${pad(vm + 1)}-${pad(d)}`, cl = isClosed(s);
    h += `<button type="button" class="day${cl ? " closed" : ""}${s === $("d").value ? " on" : ""}" data-d="${s}" ${cl || s < todayStr ? "disabled" : ""}${cl ? ' title="公休"' : ""}>${d}</button>`;
  }
  $("cal").innerHTML = h + "</div>";
}
$("cal").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) return;
  if (b.dataset.nav) { vm += +b.dataset.nav; if (vm < 0) { vm = 11; vy--; } if (vm > 11) { vm = 0; vy++; } }
  else if (b.dataset.d) $("d").value = b.dataset.d;
  renderCal();
});
renderCal();
fetch(API + "/config").then(r => r.json()).then(j => { if (Array.isArray(j.weekdays)) { closed = j; if ($("d").value && isClosed($("d").value)) $("d").value = ""; renderCal(); } }).catch(() => {});

// ---- 流程 ----
async function call(path, opt) { const r = await fetch(API + path, opt); const j = await r.json(); if (!r.ok) throw new Error(j.error || "發生錯誤"); return j; }
let CODE;
function show(m) { $("pCard").hidden = m !== "card"; $("pBank").hidden = m !== "bank"; $("tCard").classList.toggle("on", m === "card"); $("tBank").classList.toggle("on", m === "bank"); }
function step2(j) {
  $("s1").hidden = true; $("s3").hidden = true; $("s2").hidden = false;
  $("sum").textContent = `${j.date}　${j.time}　${j.party} 位`; $("amt").textContent = "$" + j.deposit;
  $("bank").textContent = BANK; $("code").textContent = j.code; CODE = j.code;
  $("tCard").hidden = !PAY.card; $("tBank").hidden = !PAY.transfer; show(PAY.card ? "card" : "bank");
}
$("tCard").onclick = () => show("card"); $("tBank").onclick = () => show("bank");
$("go").onclick = async () => {
  err(); const d = $("d").value;
  if (!d) return err("請選擇日期");
  if (isClosed(d)) return err("這天公休，請選擇其他日期");
  $("go").disabled = true;
  try { step2(await call("/create", {method: "POST", headers: HDR, body: JSON.stringify({date: d, time: pad(wH.get()) + ":" + pad(wM.get()), party: wP.get(), name: $("name").value, phone: $("phone").value, email: $("email").value})})); }
  catch (e) { err(e.message); } finally { $("go").disabled = false; }
};
$("payCard").onclick = async () => {
  err(); $("payCard").disabled = true;
  try {
    const j = await call("/pay", {method: "POST", headers: HDR, body: JSON.stringify({code: CODE})});
    const f = document.createElement("form"); f.method = "POST"; f.action = j.action;
    for (const k in j.fields) { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = j.fields[k]; f.appendChild(i); }
    document.body.appendChild(f); f.submit();
  } catch (e) { err(e.message); $("payCard").disabled = false; }
};
$("send").onclick = async () => {
  err(); $("send").disabled = true;
  try { await call("/notice", {method: "POST", headers: HDR, body: JSON.stringify({code: CODE, last5: $("l5").value})});
    $("s2").hidden = true; $("s3").hidden = false; $("done").textContent = "已收到您的後五碼。核對訂金後會寄訂位成功通知到您的 Email。"; }
  catch (e) { err(e.message); } finally { $("send").disabled = false; }
};
const q = new URLSearchParams(location.search).get("code");
if (q) call("/lookup?code=" + encodeURIComponent(q)).then(j => {
  if (j.status === "paid") { $("s1").hidden = true; $("s3").hidden = false; $("done").textContent = "付款完成，訂位已確認，確認信已寄到您的 Email。期待您的光臨。"; }
  else { step2(j); err("如果您剛完成刷卡，請稍等幾秒後重新整理頁面。"); }
}).catch(e => err(e.message));
