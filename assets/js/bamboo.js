// 讀取 bamboo-menu.js 產生菜單與導覽列；白天／夜晚切換（日月東昇西落）、語言切換、訂位按鈕。
const $ = id => document.getElementById(id);
const t = a => `<span class="zh">${a[0]}</span><span class="en">${a[1]}</span>`;
const item = i => `<article class="item" data-search="${[...(i.name||[]), ...(i.desc||[]), ...(i.tag||[]), i.price||""].join(" ").replace(/"/g,"&quot;").toLowerCase()}"><h3>${t(i.name)}${i.soon ? `<span class="soon">${t(["即將推出", "Coming soon"])}</span>` : ""}</h3>` +
  (i.price ? `<div class="p">${i.price}</div>` : "") + (i.desc ? `<div class="d">${t(i.desc)}</div>` : "") + (i.tag ? `<div class="t">${t(i.tag)}</div>` : "") + `</article>`;
const head = s => `<h2>${t(s.title)}</h2>` + (s.sub ? `<p class="sub">${t(s.sub)}</p>` : `<div style="height:22px"></div>`);
const grid = items => `<div class="items">${items.map(item).join("")}</div>`;
const spread = s => `<div class="spread"><img class="zh" alt="${s.title[0]}菜單" loading="lazy" decoding="async" src="${s.spread.zh}"><img class="en" alt="${s.title[1]} menu" loading="lazy" decoding="async" src="${s.spread.en}"></div>` +
  `<details><summary>${t(["文字版菜單", "Text version"])}</summary>${grid(s.items)}</details>`;

const secBody = s => (s.cols
  ? (s.title ? head(s) : "") + `<div class="cols">${s.cols.map(c => `<div>${head(c)}${c.items.map(item).join("")}</div>`).join("")}</div>`
  : head(s) + (s.spread ? spread(s) : grid(s.items))) + (s.note ? `<p class="snote">${t(s.note)}</p>` : "");
$("menu").innerHTML = MENU.map(s => `<section class="sec rv" id="${s.id}" data-when="${s.when || "both"}">` + secBody(s) + `</section>`).join("");

// ---- 即時搜尋：品名、原料、風味與價格 ----
const searchInput = $("menu-search"), clearSearch = $("clear-search"), searchHint = $("search-hint"), noResults = $("no-results");
function filterMenu() {
  const q = searchInput.value.trim().toLocaleLowerCase();
  let visible = 0;
  document.querySelectorAll("#menu .sec").forEach(section => {
    const items = [...section.querySelectorAll(".item")];
    let sectionMatches = 0;
    items.forEach(el => {
      const match = !q || (el.dataset.search || "").includes(q);
      el.hidden = !match;
      if (match) sectionMatches++;
    });
    // 圖像菜單的文字版在 details 內，搜尋時自動展開
    section.querySelectorAll("details").forEach(d => { if (q) d.open = true; });
    const activeTheme = !section.dataset.when || section.dataset.when === "both" || section.dataset.when === body.dataset.t;
    const show = activeTheme && (!q || sectionMatches > 0);
    section.hidden = !show;
    if (show) visible += sectionMatches;
  });
  clearSearch.hidden = !q;
  noResults.hidden = !q || visible > 0;
  searchHint.textContent = q ? (body.dataset.l === "en" ? `${visible} matching items` : `找到 ${visible} 個品項`) : (body.dataset.l === "en" ? "Search by name, ingredient, flavor or price." : "可搜尋品名、原料、風味或價格。");
}
searchInput.addEventListener("input", filterMenu);
clearSearch.addEventListener("click", () => { searchInput.value = ""; filterMenu(); searchInput.focus(); });


// ---- 白天／夜晚 ----
const body = document.body, sun = $("sunArm"), moon = $("moonArm");
const place = (el, a, anim) => { if (!anim) el.style.transition = "none"; el.style.setProperty("--a", a + "deg"); if (!anim) { void el.offsetWidth; el.style.transition = ""; } };
let theme = null;
function renderNav() {
  $("navlinks").innerHTML = MENU.filter(s => s.nav && (!s.when || s.when === theme)).map(s => `<a href="#${s.id}">${t(s.nav)}</a>`).join("") +
    `<a href="#reserve" style="color:var(--bronze);font-weight:600">${t(["訂位", "Reserve"])}</a>`;
}
function setTheme(next, first) {
  if (next === theme) return;
  theme = next; body.dataset.t = next; if (typeof filterMenu === "function") filterMenu();
  const orderCta = $("day-order-cta"); if (orderCta) orderCta.hidden = next !== "day";
  document.querySelectorAll(".mode").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.t === next)));
  renderNav();
  // 日月永遠由東（左）往西（右）走：日落時月亮從東邊升起，天亮時太陽從東邊升起
  if (first) { place(next === "night" ? sun : moon, 112, false); }
  const rising = next === "night" ? moon : sun, setting = next === "night" ? sun : moon;
  place(rising, -112, false);
  setTimeout(() => { place(setting, 112, true); place(rising, next === "night" ? 12 : -18, true); }, first ? 350 : 30);
  if (!first) { const m = $("menu"); m.classList.remove("swap"); void m.offsetWidth; m.classList.add("swap"); }
}
const hr = new Date(Date.now() + 8 * 3600e3).getUTCHours();   // 台灣時間：19:00–02:00 預設夜晚
setTheme(hr >= 19 || hr < 2 ? "night" : "day", true);
$("theme").onclick = () => setTheme(theme === "day" ? "night" : "day");
document.querySelectorAll(".mode").forEach(b => b.onclick = () => setTheme(b.dataset.t));

// 星星
$("stars").innerHTML = Array.from({length: 70}, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${1 + Math.random() * 2}px;height:${1 + Math.random() * 2}px;animation-delay:${(Math.random() * 3).toFixed(2)}s"></i>`).join("");

// ---- 語言 ----
let saved; try { saved = localStorage.getItem("bamboo-lang"); } catch (e) {}
function setLang(l) { body.dataset.l = l; document.documentElement.lang = l === "en" ? "en" : "zh-Hant"; searchInput.placeholder = l === "en" ? "Search name, ingredient or flavor…" : "搜尋品名、原料或風味…"; try { localStorage.setItem("bamboo-lang", l); } catch (e) {} if (typeof filterMenu === "function") filterMenu(); }
setLang(saved === "en" ? "en" : "zh");
$("lang").onclick = () => setLang(body.dataset.l === "zh" ? "en" : "zh");

// ---- 訂位按鈕、頁尾連結 ----
if (SITE.bookUrl) $("book").href = SITE.bookUrl; else { $("book").hidden = true; $("soon").hidden = false; }
$("social").innerHTML =
  (SITE.facebook ? `<li><a href="${SITE.facebook}">Facebook</a></li>` : "") +
  (SITE.instagram ? `<li><a href="${SITE.instagram}">Instagram</a></li>` : "") +
  (SITE.email ? `<li><a href="mailto:${SITE.email}">Email</a></li>` : "");

// ---- 捲動淡入 ----
const rv = document.querySelectorAll(".rv");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .08});
  rv.forEach(el => io.observe(el));
} else rv.forEach(el => el.classList.add("in"));
