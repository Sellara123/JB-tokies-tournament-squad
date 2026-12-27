// Daftar tim: cari, filter, urutkan, favorit, detail dengan statistik, tautan langsung (#tim=Nama).
const C = window.JB, U = window.UI, { $, esc, ic, bg, flag, reveal, toast, modal } = U, g = $("#grid"); let all = [], ms = [];
$("#nf").innerHTML = '<option value="">Semua negara</option>' + Object.keys(C.NATIONS).map(n => `<option>${esc(n)}</option>`).join("");
const rec = n => { const my = ms.filter(m => m.status === "Selesai" && m.teamA !== "BYE" && m.teamB !== "BYE" && (m.teamA === n || m.teamB === n)); const w = my.filter(m => m.winner === n).length; return { p: my.length, w, l: my.length - w }; };
const draw = () => {
  const q = $("#q").value.toLowerCase().trim(), n = $("#nf").value, so = $("#so").value;
  const l = all.filter(t => (!n || t.nation === n) && (t.team + " " + t.tag + " " + (t.players || []).map(p => p.name).join(" ")).toLowerCase().includes(q))
    .sort((a, b) => so === "fav" ? (U.fav.has(b.team) - U.fav.has(a.team)) || a.team.localeCompare(b.team) : so === "new" ? 0 : a.team.localeCompare(b.team));
  $("#ct").textContent = `${l.length} dari ${all.length} tim`;
  g.innerHTML = l.map(t => { const r = rec(t.team); return `<details class="t"><summary><div class="lg" ${bg(t.logo)}></div><div><b>${esc(t.team)}</b><span>${flag(t.nation)}${esc(t.tag)} · ${esc(t.nation)}${r.p ? ` · ${r.w}M ${r.l}K` : ""}</span></div><button class="fav ${U.fav.has(t.team) ? "on" : ""}" data-f="${esc(t.team)}" type="button" aria-label="Favorit">${ic("star")}</button></summary><div class="ro">${(t.players || []).map(p => `<div><i ${bg(p.photo)}></i>${esc(p.name)}<small>${p.sub ? "Cadangan" : "Inti"}</small></div>`).join("")}<div style="gap:8px"><button class="btn ghost sm" data-d="${esc(t.team)}" type="button">${ic("eye")} Profil</button><button class="btn ghost sm" data-s="${esc(t.team)}" type="button">${ic("link")} Bagikan</button></div></div></details>`; }).join("")
    || `<div class="empty">${ic("search")}<span>${all.length ? "Tidak ada tim yang cocok dengan pencarian." : "Belum ada tim terverifikasi."}</span></div>`;
};
const profile = n => {
  const t = all.find(x => x.team === n); if (!t) return; const r = rec(n), nx = ms.filter(m => m.status !== "Selesai" && (m.teamA === n || m.teamB === n))[0];
  modal(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px"><div class="lg" ${bg(t.logo)} style="width:72px;height:72px"></div><div><h3 style="margin:0">${esc(t.team)}</h3><span style="color:var(--mute)">${flag(t.nation)}${esc(t.tag)} · ${esc(t.nation)}</span></div></div>
   <div class="statgrid"><div><b>${r.p}</b><span>Main</span></div><div><b>${r.w}</b><span>Menang</span></div><div><b>${r.l}</b><span>Kalah</span></div></div>
   ${nx ? `<p>${ic("clock")} Berikutnya: <b>${esc(nx.teamA)} vs ${esc(nx.teamB)}</b> ${nx.time ? "· " + U.fmtTime(nx.time) : ""}</p>` : ""}
   <div class="ro" style="padding:0">${(t.players || []).map(p => `<div><i ${bg(p.photo)}></i>${esc(p.name)}<small>${p.sub ? "Cadangan" : "Inti"}</small></div>`).join("")}</div><p style="margin-top:16px"><button class="btn ghost sm" data-close>Tutup</button></p>`);
};
g.innerHTML = U.skeleton(6);
$("#q").addEventListener("input", draw); $("#nf").addEventListener("change", draw); $("#so").addEventListener("change", draw);
g.addEventListener("click", e => {
  const f = e.target.closest("[data-f]"); if (f) { e.preventDefault(); const on = U.fav.toggle(f.dataset.f); toast(on ? `${f.dataset.f} masuk favorit.` : "Dihapus dari favorit."); return draw(); }
  const d = e.target.closest("[data-d]"); if (d) return profile(d.dataset.d);
  const s = e.target.closest("[data-s]"); if (s) U.share(s.dataset.s + " · " + C.NAME, location.origin + location.pathname + "#tim=" + encodeURIComponent(s.dataset.s));
});
let first = true;
Auth.watch("public", t => { all = t; draw(); reveal(); if (first) { first = false; const m = location.hash.match(/#tim=(.+)/); if (m) { const n = decodeURIComponent(m[1]); $("#q").value = n; draw(); profile(n); } } }, e => { g.innerHTML = `<div class="empty">${ic("alert")}<span>Tim tidak bisa dimuat: ${esc(e.message)}</span></div>`; });
Auth.watch("matches", d => { ms = d; draw(); }, () => { });
