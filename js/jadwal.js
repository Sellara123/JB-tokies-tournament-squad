// Halaman jadwal dan hasil pertandingan (realtime).
const { $, $$, esc, ic, fmtTime } = window.UI; let ms = [], flt = "all";
const lab = (m, n) => ({ 0: "Final", 1: "Semifinal", 2: "Perempat final", 3: "16 besar", 4: "32 besar" })[n - m.round] || `Babak ${m.round}`;
const draw = () => {
  const n = Math.max(0, ...ms.map(m => +m.round)), ord = { Live: 0, Menunggu: 1, Selesai: 2 };
  const l = ms.filter(m => m.teamA !== "BYE" && m.teamB !== "BYE" && (flt === "all" || m.status === flt))
    .sort((a, b) => (ord[a.status] - ord[b.status]) || ((a.time || "z") > (b.time || "z") ? 1 : -1) || a.round - b.round || a.match - b.match);
  $("#list").innerHTML = l.map(m => `<div class="mc ${m.status === "Live" ? "live" : ""}"><div><span class="rn">${lab(m, n)}</span><div style="color:var(--mute);font-size:.8rem">Match ${m.match}${m.bo ? " · Bo" + m.bo : ""}</div></div>
   <div class="t1">${esc(m.teamA) || "Menunggu pemenang"}</div><div class="sc">${m.status === "Menunggu" ? "VS" : esc(m.scoreA) + " : " + esc(m.scoreB)}</div><div>${esc(m.teamB) || "Menunggu pemenang"}</div>
   <div class="st"><span class="bd ${m.status}">${m.status === "Live" ? "LIVE" : esc(m.status)}</span>${m.time ? `<div>${ic("clock")} ${fmtTime(m.time)}</div>` : ""}</div></div>`).join("")
    || `<div class="empty">${ic("cal")}<span>${ms.length ? "Tidak ada match pada kategori ini." : "Jadwal dirilis bersama bracket setelah verifikasi tim selesai."}</span></div>`;
};
$("#list").innerHTML = window.UI.skeleton(4);
$$(".tabs button").forEach(b => b.onclick = () => { flt = b.dataset.f; $$(".tabs button").forEach(x => x.classList.toggle("on", x === b)); draw(); });
Auth.watch("matches", d => { ms = d; draw(); }, e => { $("#list").innerHTML = `<div class="empty">${ic("alert")}<span>Jadwal tidak bisa dimuat: ${esc(e.message)}</span></div>`; });
