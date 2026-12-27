// Jadwal dan hasil: realtime, hitung mundur per match, favorit, kalender, notifikasi.
const { $, $$, esc, ic, fmtTime, toast } = window.UI; let ms = [], flt = "all";
const U = window.UI, parse = s => new Date(String(s).length === 16 ? s + ":00+07:00" : s);
const lab = (m, n) => ({ 0: "Final", 1: "Semifinal", 2: "Perempat final", 3: "16 besar", 4: "32 besar" })[n - m.round] || `Babak ${m.round}`;
const eta = m => { if (!m.time || m.status !== "Menunggu") return ""; const s = Math.round((parse(m.time) - Date.now()) / 1000); if (s <= 0) return "Segera dimulai"; const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.floor(s % 3600 / 60); return "Mulai " + (d ? d + " hari " : "") + (h ? h + " jam " : "") + (!d ? mi + " menit lagi" : "lagi"); };
const star = n => n ? `<button class="fav ${U.fav.has(n) ? "on" : ""}" data-f="${esc(n)}" type="button" aria-label="Favorit ${esc(n)}">${ic("star")}</button>` : "";
const draw = () => {
  const n = Math.max(0, ...ms.map(m => +m.round)), ord = { Live: 0, Menunggu: 1, Selesai: 2 }, onlyFav = $("#fo").checked;
  const l = ms.filter(m => m.teamA !== "BYE" && m.teamB !== "BYE" && (flt === "all" || m.status === flt) && (!onlyFav || U.fav.has(m.teamA) || U.fav.has(m.teamB)))
    .sort((a, b) => (ord[a.status] - ord[b.status]) || ((a.time || "z") > (b.time || "z") ? 1 : -1) || a.round - b.round || a.match - b.match);
  $("#list").innerHTML = l.map(m => `<div class="mc ${m.status === "Live" ? "live" : ""}"><div><span class="rn">${lab(m, n)}</span><div style="color:var(--mute);font-size:.8rem">Match ${m.match}${m.bo ? " · Bo" + m.bo : ""}</div></div>
   <div class="t1">${star(m.teamA)} ${esc(m.teamA) || "Menunggu pemenang"}</div><div class="sc">${m.status === "Menunggu" ? "VS" : esc(m.scoreA) + " : " + esc(m.scoreB)}</div><div>${esc(m.teamB) || "Menunggu pemenang"} ${star(m.teamB)}</div>
   <div class="st"><span class="bd ${m.status}">${m.status === "Live" ? "LIVE" : esc(m.status)}</span>${m.time ? `<div>${ic("clock")} ${fmtTime(m.time)}</div>` : ""}<div>${eta(m)}</div></div></div>`).join("")
    || `<div class="empty">${ic("cal")}<span>${ms.length ? "Tidak ada match pada kategori ini." : "Jadwal dirilis bersama bracket setelah verifikasi tim selesai."}</span></div>`;
};
$("#list").innerHTML = U.skeleton(4);
$$(".tabs button").forEach(b => b.onclick = () => { flt = b.dataset.f; $$(".tabs button").forEach(x => x.classList.toggle("on", x === b)); draw(); });
$("#fo").onchange = draw;
$("#list").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; const on = U.fav.toggle(b.dataset.f); toast(on ? `${b.dataset.f} masuk favorit.` : "Dihapus dari favorit."); draw(); });
$("#nt").onclick = () => U.askNotify();
$("#ics").onclick = () => { const ev = ms.filter(m => m.time && m.teamA !== "BYE" && m.teamB !== "BYE").map(m => ({ title: `${m.teamA || "?"} vs ${m.teamB || "?"}`, start: parse(m.time).toISOString(), desc: "WARZONE RIVALS Squad Tournament by JB Tokies #1" })); if (!ev.length) return toast("Belum ada match dengan jadwal.", "err"); U.ics(ev); toast("File kalender diunduh.", "ok"); };
setInterval(draw, 30000);
Auth.watch("matches", d => { ms = d; draw(); }, e => { $("#list").innerHTML = `<div class="empty">${ic("alert")}<span>Jadwal tidak bisa dimuat: ${esc(e.message)}</span></div>`; });
