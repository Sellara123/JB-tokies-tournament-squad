// Gabungkan semua tombol alat menjadi satu panel berkategori
const CAT = { "Backup & pulihkan": ["Backup", "Export", "Import", "Web cadangan"], "Unduh CSV": ["Unduh", "CSV"], "Salin & WhatsApp": ["Salin", "WhatsApp", "Teks grup"], "Cetak": ["Cetak"], "Periksa & statistik": ["Periksa", "Statistik", "Analisis"], "Edit tim": [], "Lainnya": ["Siaran", "Halaman", "Undian"] };
const wait = setInterval(() => {
  const a = document.querySelector("#tools"), b = document.querySelector("#xt"); if (!a || !b) return; clearInterval(wait);
  const hub = document.createElement("section"); hub.className = "wrap";
  hub.innerHTML = `<h2>Alat</h2><label>Tim terpilih (untuk WhatsApp, roster, edit)</label><div id="h-team"></div><div class="tabs">${Object.keys(CAT).map((c, i) => `<button type="button" data-c="${i}">${c}</button>`).join("")}</div>${Object.keys(CAT).map((c, i) => `<div class="panel" data-pane="${i}" style="display:none"><div style="display:flex;flex-wrap:wrap;gap:8px"></div></div>`).join("")}<div id="h-out"></div>`;
  const pane = i => hub.querySelector(`[data-pane="${i}"]`), names = Object.values(CAT);
  [a, b].forEach(box => box.querySelectorAll("details").forEach(d => { const g = d.querySelector("summary").textContent, i = names.findIndex(n => n.includes(g)); if (i >= 0) d.querySelectorAll("button").forEach(x => pane(i).firstChild.append(x)); }));
  hub.querySelector("#h-team").append(document.querySelector("#tl-team")); pane(5).append(document.querySelector("#tl-edit"));
  const oa = a.querySelector("textarea"), ob = b.querySelector("textarea"); hub.querySelector("#h-out").append(oa, ob); ob.hidden = true; [oa, ob].forEach(x => x.style.width = "100%");
  const open = i => { Object.keys(names).forEach(k => pane(k).style.display = k == i ? "" : "none"); hub.querySelectorAll("[data-c]").forEach(x => x.classList.toggle("on", x.dataset.c == i)); };
  hub.addEventListener("click", e => { const t = e.target.closest("button"); if (!t) return; if (t.dataset.c) open(t.dataset.c); else { oa.hidden = !("i" in t.dataset); ob.hidden = !oa.hidden; } }, true);
  a.style.display = b.style.display = "none"; document.querySelector("#alat").prepend(hub); open(0);
}, 500);
