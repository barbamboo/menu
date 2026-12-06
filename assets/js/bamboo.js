// 讀取 bamboo-menu.js 產生導覽列與菜單，處理語言切換、訂位按鈕、頁尾連結。
const t = a => `<span class="zh">${a[0]}</span><span class="en">${a[1]}</span>`;
const item = i => `<div class="item"><h3>${t(i.name)}${i.soon ? `<span class="soon">${t(["即將推出", "Coming soon"])}</span>` : ""}</h3>` +
  (i.price ? `<div class="p">${i.price}</div>` : "") + (i.desc ? `<div class="d">${t(i.desc)}</div>` : "") + (i.tag ? `<div class="t">${t(i.tag)}</div>` : "") + `</div>`;
const head = s => `<div class="pfblock-header"><h2 class="pfblock-title">${t(s.title)}</h2><div class="pfblock-line"></div>` +
  (s.sub ? `<div class="pfblock-subtitle">${t(s.sub)}</div>` : "") + `</div>`;
const grid = items => `<div class="row">${items.map(i => `<div class="col-sm-6">${item(i)}</div>`).join("")}</div>`;
const spread = s => `<div class="spread"><img class="zh" alt="${s.title[0]}菜單" src="${s.spread.zh}"><img class="en" alt="${s.title[1]} menu" src="${s.spread.en}"></div>` +
  `<p class="spread-hint">${t(["可左右滑動查看完整菜單。", "Swipe sideways to see the full menu."])}</p>` +
  `<details><summary>${t(["文字版菜單", "Text version"])}</summary>${grid(s.items)}</details>`;

document.getElementById("menu").innerHTML = MENU.map((s, i) =>
  `<section class="pfblock${i % 2 ? "" : " pfblock-gray"}" id="${s.id}"><div class="container">` +
  (s.cols ? `<div class="row">${s.cols.map(c => `<div class="col-sm-6 bb-col">${head(c)}${c.items.map(item).join("")}</div>`).join("")}</div>`
          : head(s) + (s.spread ? spread(s) : grid(s.items))) + `</div></section>`).join("");

document.querySelector("#custom-collapse ul").innerHTML =
  `<li><a href="#home">Home</a></li>` + MENU.filter(s => s.nav).map(s => `<li><a href="#${s.id}">${t(s.nav)}</a></li>`).join("") +
  `<li><a href="#reserve" style="color:orange;font-weight:bold">${t(["訂位", "Reserve"])}</a></li><li><a href="#" id="lang">EN / 中</a></li>`;

const body = document.body;
let saved; try { saved = localStorage.getItem("bamboo-lang"); } catch (e) {}
function setLang(l) { body.dataset.l = l; document.documentElement.lang = l === "en" ? "en" : "zh-Hant"; try { localStorage.setItem("bamboo-lang", l); } catch (e) {} }
setLang(saved === "en" ? "en" : "zh");
document.getElementById("lang").onclick = e => { e.preventDefault(); setLang(body.dataset.l === "zh" ? "en" : "zh"); };

const book = document.getElementById("book");
if (SITE.bookUrl) book.href = SITE.bookUrl; else { book.hidden = true; document.getElementById("soon").hidden = false; }
document.getElementById("social").innerHTML =
  (SITE.facebook ? `<li><a href="${SITE.facebook}" aria-label="Facebook"><i class="fa fa-facebook"></i></a></li>` : "") +
  (SITE.instagram ? `<li><a href="${SITE.instagram}" aria-label="Instagram"><i class="fa fa-instagram"></i></a></li>` : "") +
  (SITE.email ? `<li><a href="mailto:${SITE.email}" aria-label="Email"><i class="fa fa-envelope"></i></a></li>` : "");

// 保險：萬一模板的 custom.js 沒有收起載入畫面，這裡補收
window.addEventListener("load", () => setTimeout(() => { const p = document.getElementById("preloader"); if (p) p.style.display = "none"; }, 1500));
