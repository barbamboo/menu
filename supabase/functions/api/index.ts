import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const E = (k: string) => Deno.env.get(k)!;
const sb = createClient(E("SUPABASE_URL"), E("SUPABASE_SERVICE_ROLE_KEY"));

// ===== 可調整設定 =====
const CFG = {
  perPerson: 200, flat: 0,            // 訂金 = flat + perPerson × 人數
  seatsPerWindow: 20, dwellMin: 90,   // 同一個 90 分鐘內最多可坐 20 人
  maxParty: 8, holdMinutes: 60,       // 單筆人數上限；未回報後五碼的保留時間
  closedWeekday: 1,                   // 0=週日 … 1=週一公休
  stepMin: 10,
  bank: "(013) 003506161974 陳O宏",
};
const SHIFTS = [["12:00", "18:00"], ["20:00", "01:00"]]; // 咖啡、調酒的「最晚可訂時間」；01:00 = 隔日凌晨
// =====================

const mins = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m + (h < 6 ? 1440 : 0); };
const validSlot = (t: string) => /^\d\d:\d\d$/.test(t) && SHIFTS.some(([a, b]) => mins(t) >= mins(a) && mins(t) <= mins(b) && (mins(t) - mins(a)) % CFG.stepMin === 0);
const label = (r: any) => r.time + (Number(r.time.slice(0, 2)) < 6 ? "（隔日凌晨）" : "");
const deposit = (n: number) => CFG.flat + CFG.perPerson * n;

async function closures() { // 公休日：每週固定休 + 特定日期（在後台設定，存在 settings 表）
  const { data } = await sb.from("settings").select("value").eq("key", "closures").maybeSingle();
  const v = (data?.value ?? {}) as { weekdays?: number[]; dates?: string[] };
  return { weekdays: Array.isArray(v.weekdays) ? v.weekdays : [CFG.closedWeekday], dates: Array.isArray(v.dates) ? v.dates : [] };
}
const ECPAY = E("ECPAY_ENV") === "prod" ? "https://payment.ecpay.com.tw" : "https://payment-stage.ecpay.com.tw";
async function mac(p: Record<string, string>) { // 綠界 CheckMacValue（SHA256）
  const q = Object.keys(p).filter((k) => k !== "CheckMacValue").sort().map((k) => `${k}=${p[k]}`).join("&");
  const raw = `HashKey=${E("ECPAY_HASH_KEY")}&${q}&HashIV=${E("ECPAY_HASH_IV")}`;
  const enc = encodeURIComponent(raw).replace(/~/g, "%7e").replace(/'/g, "%27").replace(/%20/g, "+").toLowerCase();
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(enc));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-admin-secret", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "content-type": "application/json" } });

// 寄信：優先用 Resend；沒設定的話用 Google 轉寄（MAIL_WEBHOOK_URL）。回傳空字串＝成功，否則是失敗原因
async function mail(to: string, subject: string, html: string): Promise<string> {
  let err = "";
  try {
    if (E("RESEND_API_KEY")) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${E("RESEND_API_KEY")}`, "content-type": "application/json" },
        body: JSON.stringify({ from: E("MAIL_FROM") || "Bamboo <onboarding@resend.dev>", to, subject, html }),
      });
      if (!r.ok) err = `Resend 錯誤 ${r.status}：` + (await r.text()).slice(0, 200);
    } else if (E("MAIL_WEBHOOK_URL")) {
      const r = await fetch(E("MAIL_WEBHOOK_URL"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ secret: E("MAIL_WEBHOOK_SECRET"), to, subject, html }) });
      const t = (await r.text()).trim();
      if (t !== "ok") err = "寄信服務回應：" + t.slice(0, 200);
    } else err = "尚未設定寄信服務（RESEND_API_KEY 或 MAIL_WEBHOOK_URL）";
  } catch (e) { err = "寄信失敗：" + String(e).slice(0, 200); }
  if (err) console.error(err);
  return err;
}
async function notifyOwner(subject: string, html: string) { // 通知店家自己：設定 OWNER_EMAIL 後，新訂位、待核對匯款、刷卡入帳都會寄給你
  const to = E("OWNER_EMAIL"); if (to) await mail(to, "[Bamboo] " + subject, html);
}
const info = (r: any) => `<p>日期：${r.date}　時間：${label(r)}　人數：${r.party}<br>訂金：$${r.deposit}　訂金編號：<b>${r.code}</b></p>`;
const foot = "<p>Bamboo Coffee &amp; Cocktails</p>";
// ===== LINE 群組訂單通知 =====
async function verifyLineSignature(
  body: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(body)
  );

  const expected = btoa(
    String.fromCharCode(...new Uint8Array(digest))
  );

  return expected === signature;
}

async function pushLineOrder(order: any): Promise<void> {
  try {
    const token = Deno.env.get("LINE_CHANNEL_ACCESS_TOKEN");

    if (!token) {
      console.error("LINE 未設定 Access Token");
      return;
    }

    const { data: setting, error } = await sb
      .from("settings")
      .select("value")
      .eq("key", "line_group_id")
      .maybeSingle();

    if (error || !setting?.value?.id) {
      console.error("尚未取得 LINE 群組 ID", error ?? "");
      return;
    }

    const time = new Intl.DateTimeFormat("zh-TW", {
      timeZone: "Asia/Taipei",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(new Date(order.created_at));

    const fulfillment = order.fulfillment === "dinein"
      ? `內用｜${order.table_no}`
      : "外帶";
    const pickup = order.pickup_time ? `預計取餐：${order.pickup_time}` : "";

    const items = order.items
      .map((item: any) => `${item.name} × ${item.quantity}`)
      .join("\n");

    const note = order.note
      ? `\n備註：${order.note}`
      : "";

    const message = [
      `${time}｜${order.customer_name}｜${order.phone}`,
      fulfillment,
      pickup,
      "",
      items,
      `總計：$${Number(order.total).toLocaleString("zh-TW")}${note}`
    ].join("\n").slice(0, 5000);

    const response = await fetch(
      "https://api.line.me/v2/bot/message/push",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          to: setting.value.id,
          messages: [
            { type: "text", text: message }
          ]
        })
      }
    );

    if (!response.ok) {
      console.error(
        "LINE 推播失敗：",
        response.status,
        await response.text()
      );
    }

  } catch (error) {
    console.error("LINE 推播錯誤：", String(error));
  }
}
// ===== LINE 群組訂單通知結束 =====
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url), path = url.pathname;
// LINE Webhook
if (path.endsWith("/line-webhook") && req.method === "POST") {
  const body = await req.text();
  const signature = req.headers.get("x-line-signature") ?? "";
  const secret = Deno.env.get("LINE_CHANNEL_SECRET");

  if (
    !secret ||
    !signature ||
    !(await verifyLineSignature(body, signature, secret))
  ) {
    return new Response("Invalid signature", { status: 401 });
  }

  let payload: any;

  try {
    payload = JSON.parse(body);
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  for (const event of (
    Array.isArray(payload.events) ? payload.events : []
  )) {
    const groupId =
      event?.source?.type === "group"
        ? event.source.groupId
        : null;

    if (groupId) {
      const { error } = await sb.from("settings").upsert({
        key: "line_group_id",
        value: {
          id: groupId,
          updated_at: new Date().toISOString()
        }
      });

      if (error) {
        console.error("儲存 LINE 群組 ID 失敗：", error);
      }
    }
  }

  return new Response("OK", { status: 200 });
}
  if (path.endsWith("/create")) {
    const b = await req.json(), party = Number(b.party);
    if (!/^\d{4}-\d\d-\d\d$/.test(b.date ?? "") || !validSlot(b.time ?? "") || !b.name || !b.phone || !/^\S+@\S+$/.test(b.email ?? "") || !(party >= 1 && party <= CFG.maxParty))
      return json({ error: "資料不完整、時間不正確或人數超過上限" }, 400);
    const cl = await closures();
    if (cl.weekdays.includes(new Date(b.date + "T00:00:00Z").getUTCDay()) || cl.dates.includes(b.date)) return json({ error: "這天公休，請選擇其他日期" }, 400);
    if (b.date < new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10)) return json({ error: "日期已過" }, 400);
    const hold = new Date(Date.now() - CFG.holdMinutes * 60000).toISOString(), x = mins(b.time);
    const { data: rows } = await sb.from("reservations").select("time,party,status,created_at").eq("date", b.date).in("status", ["paid", "reported", "pending"]);
    const used = (rows ?? []).filter((r) => r.status !== "pending" || r.created_at > hold).filter((r) => Math.abs(mins(r.time) - x) < CFG.dwellMin).reduce((s, r) => s + r.party, 0);
    if (used + party > CFG.seatsPerWindow) return json({ error: "此時段已額滿，請選擇其他時間" }, 409);
    const code = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
    const row = { code, date: b.date, time: b.time, party, name: String(b.name).slice(0, 40), phone: String(b.phone).slice(0, 20), email: b.email, deposit: deposit(party) };
    const { error } = await sb.from("reservations").insert(row);
    if (error) return json({ error: "建立訂位失敗，請再試一次" }, 500);
    await mail(row.email, "Bamboo 訂位：請完成訂金付款",
      `<p>${esc(row.name)} 您好，您的訂位已暫時保留 ${CFG.holdMinutes} 分鐘。</p>${info(row)}<p>匯款帳號：${CFG.bank}<br>請到 <a href="${E("SITE_URL")}/?code=${code}">這個頁面</a> 選擇信用卡付款，或轉帳後填寫帳號後五碼。付款確認後會寄出訂位成功通知。</p>${foot}`);
    await notifyOwner("新訂位（待付款）", `<p>${esc(row.name)}　${esc(row.phone)}</p>${info(row)}`);
    return json({ code, deposit: row.deposit, bank: CFG.bank, date: row.date, time: label(row), party });
  }

  if (path.endsWith("/menu-items") && req.method === "GET") { // 首頁與點餐頁讀取輕食／甜點品項（不含隱藏的）
    const { data, error } = await sb.from("menu_items").select("id,category,name_zh,name_en,desc_zh,desc_en,price,status,sort").neq("status", "hidden").order("sort").order("name_zh");
    return new Response(JSON.stringify({ items: error ? [] : (data ?? []) }), { headers: { ...cors, "content-type": "application/json", "cache-control": "public, max-age=30" } });
  }

  if (path.endsWith("/orders") && req.method === "POST") {
    const b = await req.json();
    const legacy: Record<string, {name:string; price:number}> = {
      "coffee-0": {name:"衣索比亞 切爾巴 耶加雪菲 TOP G1 日曬",price:180},
      "coffee-1": {name:"哥斯大黎加 塔拉珠 卡圖艾 黑蜜處理",price:180},
      "coffee-2": {name:"特級初榨橄欖油咖啡",price:240},
      "tea-3": {name:"舒緩茶",price:160}, "tea-4": {name:"紅龍茶",price:160}, "tea-5": {name:"梔子綠茶",price:160},
      "food-6": {name:"墨西哥捲餅（鮪魚）",price:90}, "food-7": {name:"鴨胸烤土司",price:80},
      "food-8": {name:"煙燻巴斯克乳酪蛋糕",price:120},
      "raw-cheesecake-earl": {name:"生乳酪蛋糕（伯爵）",price:140},
      "raw-cheesecake-oreo": {name:"生乳酪蛋糕（Oreo）",price:130},
      "food-10": {name:"焦糖果子鬆餅佐冰淇淋",price:160}, "food-11": {name:"烤燕麥",price:140}
    };
    // 飲品固定在程式裡；輕食與甜點以後台品項表（menu_items）為準，表還沒建立或是空的才用上面的舊清單
    const catalog: Record<string, {name:string; price:number}> = {};
    for (const [k, v] of Object.entries(legacy)) if (k.startsWith("coffee-") || k.startsWith("tea-")) catalog[k] = v;
    const { data: mi, error: miErr } = await sb.from("menu_items").select("id,name_zh,price,status");
    if (!miErr && mi && mi.length) { for (const m of mi) if (m.status === "on") catalog[m.id] = { name: m.name_zh, price: m.price }; }
    else for (const [k, v] of Object.entries(legacy)) if (!(k in catalog)) catalog[k] = v;
    if (!b.name || String(b.name).length > 40 || !/^09\d{8}$/.test(String(b.phone ?? "")) || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(String(b.pickup_time ?? "")) || String(b.pickup_time) < "12:00" || String(b.pickup_time) > "19:00" || !["dinein","takeaway"].includes(b.fulfillment) || (b.fulfillment === "dinein" && !["B1","B2","B3","B4","B5","B6","B7","A1","A2","A3","A4"].includes(String(b.table_no ?? "")))) return json({error:"請確認姓名、手機、取餐方式與桌號"},400);
    if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 20) return json({error:"訂單品項格式錯誤"},400);
    const lines: {name:string;quantity:number;price:number}[] = []; let total = 0;
    for (const line of b.items) { const p = catalog[String(line.id)]; const q = Number(line.quantity); if (!p || !Number.isInteger(q) || q < 1 || q > 20) return json({error:"包含無效品項或數量"},400); const lineTotal = p.price*q; lines.push({name:p.name,quantity:q,price:lineTotal}); total += lineTotal; }
    if (total > 20000) return json({error:"單筆訂單金額超過上限"},400);
    const orderNo = "D" + Date.now().toString(36).toUpperCase() + crypto.randomUUID().slice(0,4).toUpperCase();
    const row = {order_no:orderNo,customer_name:String(b.name).trim(),phone:String(b.phone).trim(),pickup_time:String(b.pickup_time),fulfillment:b.fulfillment,table_no:String(b.table_no ?? "").slice(0,10),note:String(b.note ?? "").slice(0,300),items:lines,total};
    const {data: createdOrder, error} = await sb
  .from("orders")
  .insert(row)
  .select("created_at")
  .single();

if (error) {
  console.error(error);
  return json({
    error:"訂單暫時無法建立，請稍後再試"
  },500);
}

await pushLineOrder({
  ...row,
  created_at: createdOrder.created_at
});
    await notifyOwner("白天新訂單 " + orderNo, `<p>${esc(row.customer_name)}　${esc(row.phone)}</p><p>預計取餐：${esc(row.pickup_time)}</p><p>${row.fulfillment === "dinein" ? "內用桌號：" + esc(row.table_no) : "外帶"}</p><ul>${lines.map(x=>`<li>${esc(x.name)} × ${x.quantity}　$${x.price}</li>`).join("")}</ul><p>總計：$${total}</p><p>備註：${esc(row.note)}</p>`);
    return json({ok:true,order_no:orderNo,total});
  }

  if (path.endsWith("/config")) return json(await closures()); // 訂位頁用：讀取公休日

  if (path.endsWith("/pay")) { // 信用卡：產生綠界付款表單
    const code = String((await req.json()).code ?? "").toUpperCase();
    const { data: r } = await sb.from("reservations").select("*").eq("code", code).eq("status", "pending").maybeSingle();
    if (!r) return json({ error: "找不到待付款的訂位" }, 404);
    if (r.created_at < new Date(Date.now() - CFG.holdMinutes * 60000).toISOString()) return json({ error: "保留時間已過，請重新訂位" }, 410);
    const trade = "BB" + code + Date.now().toString(36).toUpperCase();
    await sb.from("reservations").update({ trade_no: trade, pay_method: "card" }).eq("id", r.id);
    const f: Record<string, string> = {
      MerchantID: E("ECPAY_MERCHANT_ID"), MerchantTradeNo: trade,
      MerchantTradeDate: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace("T", " ").replace(/-/g, "/"),
      PaymentType: "aio", TotalAmount: String(r.deposit), TradeDesc: "Bamboo deposit", ItemName: "Bamboo 訂位訂金",
      ReturnURL: `${E("SUPABASE_URL")}/functions/v1/api/ecpay-callback`, ClientBackURL: `${E("SITE_URL")}/?code=${code}`,
      ChoosePayment: "Credit", EncryptType: "1",
    };
    f.CheckMacValue = await mac(f);
    return json({ action: `${ECPAY}/Cashier/AioCheckOut/V5`, fields: f });
  }

  if (path.endsWith("/ecpay-callback")) { // 綠界付款結果通知
    const p = Object.fromEntries(new URLSearchParams(await req.text()));
    if ((await mac(p)) !== p.CheckMacValue) return new Response("0|bad mac", { status: 400 });
    if (p.RtnCode === "1") {
      const { data: r } = await sb.from("reservations").update({ status: "paid", pay_method: "card" }).eq("trade_no", p.MerchantTradeNo).in("status", ["pending", "reported"]).select().maybeSingle();
      if (r) await notifyOwner("刷卡訂金已收", `<p>${esc(r.name)}　${esc(r.phone)}</p>${info(r)}`);
      if (r) await mail(r.email, "Bamboo 訂位成功", `<p>${esc(r.name)} 您好，已收到訂金，您的訂位成立。</p>${info(r)}<p>到店結帳時請告知訂金編號，訂金將折抵消費。</p>${foot}`);
    }
    return new Response("1|OK");
  }

  if (path.endsWith("/lookup")) {
    const { data: r } = await sb.from("reservations").select("code,date,time,party,deposit,status").eq("code", (url.searchParams.get("code") ?? "").toUpperCase()).maybeSingle();
    return r ? json({ ...r, time: label(r), bank: CFG.bank }) : json({ error: "找不到訂位" }, 404);
  }

  if (path.endsWith("/notice")) {
    const b = await req.json();
    if (!/^\d{5}$/.test(b.last5 ?? "")) return json({ error: "請填寫 5 位數字" }, 400);
    const { data } = await sb.from("reservations").update({ last5: b.last5, status: "reported" }).eq("code", String(b.code).toUpperCase()).in("status", ["pending", "reported"]).select();
    if (!data?.length) return json({ error: "找不到可更新的訂位（可能已逾時或已確認）" }, 404);
    await notifyOwner("匯款待核對", `<p>客人填了帳號後五碼 <b>${esc(b.last5)}</b>。請對照銀行入帳，再到後台按「確認收款」。</p><p>${esc(data[0].name)}　${esc(data[0].phone)}</p>${info(data[0])}`);
    return json({ ok: true });
  }

  if (path.endsWith("/admin")) {
    if (req.headers.get("x-admin-secret") !== E("ADMIN_SECRET")) return json({ error: "密碼錯誤" }, 401);
    const b = await req.json();
    if (b.action === "list") {
      const re = /^\d{4}-\d\d-\d\d$/;
      let q = sb.from("reservations").select("*");
      if (!b.all) { // 預設：指定日期範圍、不含已取消；all=true 時匯出全部
        q = q.gte("date", re.test(b.from ?? "") ? b.from : new Date(Date.now() + 8 * 3600e3 - 86400e3).toISOString().slice(0, 10)).neq("status", "cancelled");
        if (re.test(b.to ?? "")) q = q.lte("date", b.to);
      }
      const { data } = await q.order("date").order("time");
      return json({ rows: (data ?? []).map((r) => ({ ...r, time: label(r) })) });
    }
    if (b.action === "confirm") {
      const { data: r } = await sb.from("reservations").update({ status: "paid" }).eq("id", b.id).in("status", ["pending", "reported"]).select().maybeSingle();
      if (r) await mail(r.email, "Bamboo 訂位成功", `<p>${esc(r.name)} 您好，已收到訂金，您的訂位成立。</p>${info(r)}<p>到店結帳時請告知訂金編號，訂金將折抵消費。</p>${foot}`);
      return json({ ok: !!r });
    }
    // 白天線上訂單管理：店員後台與店內平板共用同一組即時看板
    if (b.action === "orderList") {
      const allowed = ["new", "accepted", "preparing", "ready", "completed", "cancelled"];
      const status = allowed.includes(String(b.status)) ? String(b.status) : "active";
      let q = sb.from("orders").select("id,order_no,customer_name,phone,pickup_time,fulfillment,table_no,note,items,total,status,created_at");
      if (status === "active") q = q.in("status", ["new", "accepted", "preparing", "ready"]);
      else if (status !== "all") q = q.eq("status", status);
      const { data, error } = await q.order("created_at", { ascending: false }).limit(150);
      if (error) return json({ error: "讀取訂單失敗" }, 500);
      return json({ rows: data ?? [], server_time: new Date().toISOString() });
    }
    if (b.action === "orderUpdate") {
      const transitions: Record<string, string[]> = {
        accepted: ["new"], preparing: ["accepted"], ready: ["preparing"],
        completed: ["ready", "accepted", "preparing"], cancelled: ["new", "accepted", "preparing", "ready"]
      };
      const next = String(b.status ?? "");
      if (!transitions[next] || typeof b.id !== "string") return json({ error: "無效的訂單狀態" }, 400);
      const { data, error } = await sb.from("orders").update({ status: next }).eq("id", b.id).in("status", transitions[next]).select("id,order_no,status").maybeSingle();
      if (error) return json({ error: "更新訂單失敗" }, 500);
      if (!data) return json({ error: "訂單狀態已變更，請重新整理" }, 409);
      return json({ ok: true, order: data });
    }
    if (b.action === "menuList") { // 後台：讀取全部輕食／甜點品項（含隱藏的）
      const { data, error } = await sb.from("menu_items").select("*").order("category").order("sort").order("name_zh");
      return error ? json({ error: "讀取品項失敗：" + error.message }, 500) : json({ items: data ?? [] });
    }
    if (b.action === "menuSave") { // 後台：新增或修改一個品項
      const m = b.item ?? {};
      const price = Number(m.price), sort = Math.floor(Number(m.sort ?? 0));
      const name_zh = String(m.name_zh ?? "").trim();
      if (!name_zh || name_zh.length > 60) return json({ error: "請填寫品項名稱（60 字內）" }, 400);
      if (!["food", "dessert"].includes(m.category)) return json({ error: "分類錯誤" }, 400);
      if (!Number.isInteger(price) || price < 0 || price > 20000) return json({ error: "價格要是 0 到 20000 的整數" }, 400);
      if (!["on", "soldout", "soon", "hidden"].includes(m.status)) return json({ error: "狀態錯誤" }, 400);
      const id = /^[a-z0-9-]{1,40}$/.test(String(m.id ?? "")) ? String(m.id) : "m-" + crypto.randomUUID().slice(0, 8);
      const row = { id, category: m.category, name_zh, name_en: String(m.name_en ?? "").trim().slice(0, 80), desc_zh: String(m.desc_zh ?? "").trim().slice(0, 200), desc_en: String(m.desc_en ?? "").trim().slice(0, 200), price, status: m.status, sort: Number.isFinite(sort) ? sort : 0, updated_at: new Date().toISOString() };
      const { error } = await sb.from("menu_items").upsert(row);
      return error ? json({ error: "儲存失敗：" + error.message }, 500) : json({ ok: true, id });
    }
    if (b.action === "menuDelete") {
      const { error } = await sb.from("menu_items").delete().eq("id", String(b.id ?? ""));
      return error ? json({ error: "刪除失敗" }, 500) : json({ ok: true });
    }
    if (b.action === "testMail") {
      const to = E("OWNER_EMAIL");
      if (!to) return json({ error: "還沒設定 OWNER_EMAIL" }, 400);
      const r = await mail(to, "Bamboo 測試信", "<p>如果你收到這封信，表示寄信設定正確。</p>");
      return r ? json({ error: r }, 500) : json({ ok: true });
    }
    if (b.action === "setClosures") {
      const re = /^\d{4}-\d\d-\d\d$/;
      const weekdays = (Array.isArray(b.weekdays) ? b.weekdays : []).map(Number).filter((n: number) => n >= 0 && n <= 6);
      const dates = (Array.isArray(b.dates) ? b.dates : []).filter((d: string) => re.test(d)).sort();
      const { error } = await sb.from("settings").upsert({ key: "closures", value: { weekdays, dates } });
      return error ? json({ error: "儲存失敗：" + error.message }, 500) : json({ ok: true });
    }
    if (b.action === "cancel") { await sb.from("reservations").update({ status: "cancelled" }).eq("id", b.id); return json({ ok: true }); }
    return json({ error: "unknown action" }, 400);
  }

  if (path.endsWith("/remind")) { // 每天排程呼叫，標頭帶 x-admin-secret
    if (req.headers.get("x-admin-secret") !== E("ADMIN_SECRET")) return json({ error: "no" }, 401);
    const t = new Date(Date.now() + 32 * 3600e3).toISOString().slice(0, 10);
    const { data } = await sb.from("reservations").select("*").eq("date", t).eq("status", "paid").eq("reminded", false);
    for (const r of data ?? []) {
      await mail(r.email, "Bamboo 明天見", `<p>${esc(r.name)} 您好，提醒您明天的訂位。</p>${info(r)}${foot}`);
      await sb.from("reservations").update({ reminded: true }).eq("id", r.id);
    }
    return json({ sent: data?.length ?? 0 });
  }
  return json({ error: "not found" }, 404);
});
