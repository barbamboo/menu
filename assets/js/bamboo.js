// 讀取 bamboo-menu.js 產生導覽列與菜單，處理語言切換、訂位按鈕、頁尾連結。
const t = a => `<span class="zh">${a[0]}</span><span class="en">${a[1]}</span>`;
const item = i => `<div class="item"><h3>${t(i.name)}${i.soon ? `<span class="soon">${t(["即將推出", "Coming soon"])}</span>` : ""}</h3>` +
  (i.price ? `<div class="p">${i.price}</div>` : "") + (i.desc ? `<div class="d">${t(i.desc)}</div>` : "") + (i.tag ? `<div class="t">${t(i.tag)}</div>` : "") + `</div>`;
const head = s => `<h2>${t(s.title)}</h2><p class="sub">${s.sub ? t(s.sub) : "&nbsp;"}</p>`;
const grid = items => `<div class="items">${items.map(item).join("")}</div>`;
const spread = s => `<div class="spread"><img class="zh" alt="${s.title[0]}菜單" src="${s.spread.zh}"><img class="en" alt="${s.title[1]} menu" src="${s.spread.en}"></div>` +
  `<p class="spread-hint">${t(["可左右滑動查看完整菜單。", "Swipe sideways to see the full menu."])}</p>` +
  `<details><summary>${t(["文字版菜單", "Text version"])}</summary>${grid(s.items)}</details>`;

document.getElementById("menu").innerHTML = MENU.map(s => `<section class="sec" id="${s.id}">` +
  (s.cols ? `<div class="cols">${s.cols.map(c => `<div>${head(c)}${c.items.map(item).join("")}</div>`).join("")}</div>`
          : head(s) + (s.spread ? spread(s) : grid(s.items))) + `</section>`).join("");

document.getElementById("navlinks").innerHTML = MENU.filter(s => s.nav).map(s => `<a href="#${s.id}">${t(s.nav)}</a>`).join("") +
  `<a href="#reserve" style="color:var(--bronze);font-weight:600">${t(["訂位", "Reserve"])}</a>`;

const body = document.body;
let saved; try { saved = localStorage.getItem("bamboo-lang"); } catch (e) {}
function setLang(l) { body.dataset.l = l; document.documentElement.lang = l === "en" ? "en" : "zh-Hant"; try { localStorage.setItem("bamboo-lang", l); } catch (e) {} }
setLang(saved === "en" ? "en" : "zh");
document.getElementById("lang").onclick = () => setLang(body.dataset.l === "zh" ? "en" : "zh");

const book = document.getElementById("book");
if (SITE.bookUrl) book.href = SITE.bookUrl; else { book.hidden = true; document.getElementById("soon").hidden = false; }
document.getElementById("social").innerHTML =
  (SITE.facebook ? `<li><a href="${SITE.facebook}">Facebook</a></li>` : "") +
  (SITE.instagram ? `<li><a href="${SITE.instagram}">Instagram</a></li>` : "") +
  (SITE.email ? `<li><a href="mailto:${SITE.email}">Email</a></li>` : "");
