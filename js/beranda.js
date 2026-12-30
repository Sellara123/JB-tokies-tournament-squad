// Carousel (diatur admin) dan siaran langsung di beranda
const C = window.JB, { $, esc } = window.UI; let lastC = "", lastT = "";
const safe = u => /^(https:|data:image\/|img\/)/.test(u || "");
function draw() {
  const set = window.UI.state.set, list = (set.slides || []).filter(x => safe(x.img)), c = JSON.stringify(list);
  if (c !== lastC) { lastC = c; $("#car").hidden = !list.length; $("#car .tr").innerHTML = list.map(x => { const i = `<img src="${esc(x.img)}" alt="">`; return /^https:/.test(x.link || "") ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">${i}</a>` : `<div>${i}</div>`; }).join(""); }
  const yt = (set.streamUrl || C.STREAM_URL || "").match(/(?:youtu\.be\/|v=|\/live\/|embed\/)([\w-]{11})/);
  const src = yt ? `https://www.youtube.com/embed/${yt[1]}?autoplay=1&mute=1&controls=0&playsinline=1` : (C.LIVE_URL ? C.LIVE_URL.replace(/\/?$/, "/") : "live-streaming/") + "overlay.html";
  if (src !== lastT) { lastT = src; $("#tv").innerHTML = `<iframe src="${esc(src)}" title="Siaran" allow="autoplay; encrypted-media" width="1280" height="720"></iframe>`; fit(); }
}
const fit = () => { const i = $("#tv iframe"); if (i) i.style.transform = `scale(${$("#tv").clientWidth / 1280})`; };
setInterval(() => { const t = $("#car .tr"); if (t.children.length > 1 && !document.hidden) t.scrollTo({ left: t.scrollLeft + t.clientWidth >= t.scrollWidth - 20 ? 0 : t.scrollLeft + t.clientWidth, behavior: "smooth" }); }, 4500);
addEventListener("resize", fit); document.addEventListener("jb-data", draw); draw();
