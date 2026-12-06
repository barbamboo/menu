const $ = id => document.getElementById(id);
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m + (h < 6 ? 1440 : 0); };
const fmt = x => { x %= 1440; return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); };
$("t").innerHTML = SHIFTS.map(([n, a, b]) => { let o = ""; for (let x = mins(a); x <= mins(b); x += STEP) o += `<option value="${fmt(x)}">${fmt(x)}${x >= 1440 ? "（隔日）" : ""}</option>`; return `<optgroup label="${n}">${o}</optgroup>`; }).join("");
$("n").innerHTML = Array.from({length: MAX_PARTY}, (_, i) => `<option>${i + 1}</option>`).join("");
$("d").min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const upd = () => $("dep").textContent = `訂金 $${FLAT + PER_PERSON * $("n").value}，到店消費時折抵。`;
$("n").onchange = upd; upd();
const err = m => $("msg").textContent = m || "";
async function call(path, opt) { const r = await fetch(API + path, opt); const j = await r.json(); if (!r.ok) throw new Error(j.error || "發生錯誤"); return j; }
function step2(j) {
  $("s1").hidden = true; $("s3").hidden = true; $("s2").hidden = false;
  $("sum").textContent = `${j.date}　${j.time}　${j.party} 位`; $("amt").textContent = "$" + j.deposit;
  $("bank").textContent = j.bank; $("code").textContent = j.code; window.__code = j.code;
}
$("go").onclick = async () => {
  err(); const d = $("d").value;
  if (!d) return err("請選擇日期");
  if (new Date(d + "T00:00:00Z").getUTCDay() === CLOSED_WEEKDAY) return err("週一公休，請選擇其他日期");
  $("go").disabled = true;
  try { step2(await call("/create", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({date: d, time: $("t").value, party: $("n").value, name: $("name").value, phone: $("phone").value, email: $("email").value})})); }
  catch (e) { err(e.message); } finally { $("go").disabled = false; }
};
$("send").onclick = async () => {
  err(); $("send").disabled = true;
  try { await call("/notice", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({code: window.__code, last5: $("l5").value})});
    $("s2").hidden = true; $("s3").hidden = false; $("done").textContent = "已收到您的後五碼。核對訂金後會寄訂位成功通知到您的 Email。"; }
  catch (e) { err(e.message); } finally { $("send").disabled = false; }
};
const q = new URLSearchParams(location.search).get("code");
if (q) call("/lookup?code=" + encodeURIComponent(q)).then(j => { if (j.status === "paid") { $("s1").hidden = true; $("s3").hidden = false; $("done").textContent = "訂位已確認，期待您的光臨。"; } else step2(j); }).catch(e => err(e.message));
