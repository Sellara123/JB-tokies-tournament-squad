// Panel admin: verifikasi tim, detail roster, skor dan jadwal match, bracket, backup, ekspor CSV.
const C = window.JB, { $, $$, esc, ic, toast, modal, bg } = window.UI, app = $("#app"), MS = ["Menunggu", "Live", "Selesai"];
let D = null, tab = "teams", q = "", sf = "all";

Auth.init(U => {
  $("#gate").hidden = !!U;
  if (!U) { app.innerHTML = ""; $("#hd").innerHTML = ""; return Auth.btn($("#gbtn")); }
  $("#hd").innerHTML = `<span>${esc(U.name)}</span> <button class="btn ghost sm" id="lo">${ic("logout")} Keluar</button>`; $("#lo").onclick = () => Auth.out(); load();
});

async function load() {
  app.innerHTML = window.UI.skeleton(3);
  const m = await Auth.call({ action: "me" });
  if (!m.ok || !m.isAdmin) return app.innerHTML = `<div class="empty">${ic("lock")}<span>${esc(m.error || "Akun ini bukan admin. Tambahkan dokumen dengan ID = email Anda (huruf kecil) di koleksi admins pada Firestore.")}</span></div>`;
  const a = await Auth.call({ action: "admin" }); if (!a.ok) return app.innerHTML = `<div class="empty">${ic("alert")}<span>${esc(a.error)}</span></div>`;
  D = a; render();
}

const n = s => D.teams.filter(t => t.status === s).length;
function render() {
  const live = D.matches.filter(m => m.status === "Live").length, done = D.matches.filter(m => m.status === "Selesai" && m.teamA !== "BYE" && m.teamB !== "BYE").length;
  app.innerHTML = `<div class="stat"><div><small>Pending</small>${n("Pending")}</div><div><small>Confirmed</small>${n("Confirmed")} / ${C.SLOTS}</div><div><small>Rejected</small>${n("Rejected")}</div><div><small>Total tim</small>${D.teams.length}</div><div><small>Match live</small>${live}</div><div><small>Match selesai</small>${done}</div></div>
  <div class="tabs">${[["teams", "Tim"], ["matches", "Pertandingan"], ["tools", "Alat"]].map(([k, t]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}">${t}</button>`).join("")}</div><div id="pane">${tab === "teams" ? teams() : tab === "matches" ? matches() : tools()}</div>`;
}

function teams() {
  const l = D.teams.filter(t => (sf === "all" || t.status === sf) && (t.team + t.tag + t.captain + t.owner + t.id + t.nation).toLowerCase().includes(q.toLowerCase()));
  return `<div class="toolbar"><input id="aq" type="search" placeholder="Cari tim, kapten, email, kode" value="${esc(q)}"><select id="af">${["all", "Pending", "Confirmed", "Rejected"].map(s => `<option value="${s}" ${s === sf ? "selected" : ""}>${s === "all" ? "Semua status" : s}</option>`).join("")}</select><span>${l.length} tim</span></div>
  <div class="tb"><table><tr><th>Kode</th><th>Tim</th><th>Negara</th><th>Kapten</th><th>WhatsApp</th><th>Akun</th><th>Status</th><th>Aksi</th></tr>${l.map(t => `<tr><td>${esc(t.id)}</td><td><b>${esc(t.team)}</b> [${esc(t.tag)}]</td><td>${esc(t.nation)}</td><td>${esc(t.captain)}</td><td><a href="https://wa.me/${esc(String(t.phone).replace(/\D/g, ""))}" target="_blank" rel="noopener">${esc(t.phone)}</a></td><td>${esc(t.owner)}</td><td><span class="bd ${t.status}">${t.status}</span></td>
   <td><button class="btn ghost sm" data-d="${t._row}">${ic("eye")} Detail</button> <button class="btn sm" data-st="Confirmed" data-r="${t._row}">Confirm</button> <button class="btn ghost sm" data-st="Rejected" data-r="${t._row}">Reject</button> <button class="btn ghost sm" data-st="Pending" data-r="${t._row}">Pending</button> <button class="btn ghost sm" data-del="${t._row}" title="Hapus">${ic("trash")}</button></td></tr>`).join("") || '<tr><td colspan="8">Tidak ada tim.</td></tr>'}</table></div>`;
}

function matches() {
  const n_ = Math.max(0, ...D.matches.map(m => +m.round)), lab = r => ({ 0: "Final", 1: "Semifinal", 2: "Perempat final", 3: "16 besar", 4: "32 besar" })[n_ - r] || "Babak " + r;
  return `<p><button class="btn sm" id="gb">${ic("bracket")} Buat bracket dari tim Confirmed</button> <span style="color:var(--mute)">Bracket lama ditimpa. Tim diacak, BYE otomatis lolos.</span></p>
  <div class="tb"><table><tr><th>Babak</th><th>Match</th><th>Tim A</th><th>Skor A</th><th>Skor B</th><th>Tim B</th><th>Jadwal</th><th>Status</th><th></th></tr>${D.matches.map(m => { const by = m.teamA === "BYE" || m.teamB === "BYE";
    return `<tr data-m="${m._row}"><td>${lab(m.round)}</td><td>#${m.match}</td><td>${esc(m.teamA) || "–"}</td><td><input type="number" min="0" max="9" value="${m.scoreA}" ${by ? "disabled" : ""}></td><td><input type="number" min="0" max="9" value="${m.scoreB}" ${by ? "disabled" : ""}></td><td>${esc(m.teamB) || "–"}</td>
     <td><input type="datetime-local" value="${esc(m.time || "")}" ${by ? "disabled" : ""}></td><td><select ${by ? "disabled" : ""}>${MS.map(s => `<option ${s === m.status ? "selected" : ""}>${s}</option>`).join("")}</select></td><td>${by ? "BYE" : `<button class="btn sm" data-sm>${ic("check")} Simpan</button>`}</td></tr>`; }).join("") || '<tr><td colspan="9">Belum ada bracket.</td></tr>'}</table></div>`;
}

function tools() {
  return `<div class="two"><div class="panel"><h3>Cadangkan ke Google Sheets</h3><p style="color:var(--mute)">Menyalin semua tim dan match ke spreadsheet panitia lewat Apps Script. Sheets hanya salinan, mengeditnya tidak mengubah data Firestore.</p><button class="btn sm" id="bkp">${ic("sheet")} Cadangkan sekarang</button></div>
  <div class="panel"><h3>Ekspor CSV</h3><p style="color:var(--mute)">Unduh daftar tim lengkap (termasuk kontak) untuk arsip panitia. Jaga kerahasiaan file ini.</p><button class="btn sm" id="csv">${ic("download")} Unduh teams.csv</button></div></div>
  <div class="panel" style="margin-top:20px"><h3>Checklist hari H</h3><ul class="check"><li>${ic("check-c")}Semua tim Pending sudah diputuskan (Confirm atau Reject beserta catatan).</li><li>${ic("check-c")}Bracket dibuat setelah pendaftaran ditutup dan kuota final.</li><li>${ic("check-c")}Jadwal tiap match diisi agar tampil di halaman Jadwal.</li><li>${ic("check-c")}Tandai match Live saat dimulai, isi skor, lalu Selesai agar pemenang naik otomatis.</li><li>${ic("check-c")}Lakukan backup ke Sheets setelah setiap babak.</li></ul></div>`;
}

const csv = () => {
  const H = ["id", "status", "team", "tag", "nation", "city", "captain", "phone", "email", "discord", "owner", "managers", "p1Name", "p1Id", "p2Name", "p2Id", "p3Name", "p3Id", "p4Name", "p4Id", "p5Name", "p5Id", "p6Name", "p6Id"];
  const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const b = new Blob(["\ufeff" + [H.join(","), ...D.teams.map(t => H.map(h => cell(t[h])).join(","))].join("\n")], { type: "text/csv" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "teams.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

function detail(t) {
  const pl = [1, 2, 3, 4, 5, 6].map(i => ({ n: t["p" + i + "Name"], id: t["p" + i + "Id"], ph: t["p" + i + "Photo"] })).filter(p => p.n);
  modal(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><div class="lg" ${bg(t.logo)} style="width:64px;height:64px;${t.logo ? `background-image:url('${esc(t.logo)}')` : ""}"></div><div><h3 style="margin:0">${esc(t.team)} [${esc(t.tag)}]</h3><span class="bd ${t.status}">${t.status}</span></div></div>
  <dl class="kv"><dt>Kode</dt><dd>${esc(t.id)}</dd><dt>Negara / kota</dt><dd>${esc(t.nation)} · ${esc(t.city)}</dd><dt>Kapten</dt><dd>${esc(t.captain)}</dd><dt>WhatsApp</dt><dd>${esc(t.phone)}</dd><dt>Email akun</dt><dd>${esc(t.owner)}</dd><dt>Discord</dt><dd>${esc(t.discord) || "–"}</dd><dt>Manager</dt><dd>${esc(t.managers) || "–"}</dd><dt>Daftar</dt><dd>${t.created ? new Date(t.created).toLocaleString("id-ID") : "–"}</dd><dt>Catatan</dt><dd>${esc(t.note) || "–"}</dd></dl>
  <h3 style="margin:16px 0 8px;font-size:1.2rem;color:var(--brass)">Roster</h3><div class="ro" style="padding:0">${pl.map((p, i) => `<div><i ${bg(p.ph)}></i>${esc(p.n)} <small>${esc(p.id)} · ${i > 3 ? "Cadangan" : "Inti"}</small></div>`).join("")}</div>
  <p style="margin-top:16px"><button class="btn ghost sm" data-close>Tutup</button></p>`);
}

app.addEventListener("input", e => { if (e.target.id === "aq") { q = e.target.value; const p = $("#pane"); p.innerHTML = teams(); const i = $("#aq"); i.focus(); i.setSelectionRange(q.length, q.length); } });
app.addEventListener("change", e => { if (e.target.id === "af") { sf = e.target.value; $("#pane").innerHTML = teams(); } });
app.addEventListener("click", async e => {
  const tb = e.target.closest("[data-tab]"); if (tb) { tab = tb.dataset.tab; return render(); }
  const b = e.target.closest("button"); if (!b) return; let r, ok = "";
  if (b.dataset.d) return detail(D.teams.find(t => t._row === b.dataset.d));
  if (b.id === "csv") return csv();
  if (b.dataset.st) { const note = prompt("Catatan untuk tim (opsional, ikut dikirim lewat email):"); if (note === null) return; b.disabled = true; r = await Auth.call({ action: "setStatus", row: b.dataset.r, status: b.dataset.st, note }); ok = "Status diperbarui dan email dikirim."; }
  else if (b.dataset.del) { const t = D.teams.find(x => x._row === b.dataset.del); if (!confirm(`Hapus permanen tim "${t.team}"? Data roster dan klaim ID game ikut dihapus.`)) return; r = await Auth.call({ action: "deleteTeam", row: b.dataset.del }); ok = "Tim dihapus."; }
  else if (b.hasAttribute("data-sm")) { const tr = b.closest("tr"), i = tr.querySelectorAll("input"); b.disabled = true; r = await Auth.call({ action: "setMatch", row: tr.dataset.m, scoreA: i[0].value, scoreB: i[1].value, time: i[2].value, status: tr.querySelector("select").value }); ok = "Match tersimpan."; }
  else if (b.id === "gb") { if (!confirm("Bracket lama akan ditimpa dan semua skor hilang. Lanjut?")) return; b.disabled = true; r = await Auth.call({ action: "bracket" }); ok = r.ok ? `Bracket dibuat: ${r.teams} tim, ${r.slots} slot.` : ""; }
  else if (b.id === "bkp") { b.disabled = true; r = await Auth.call({ action: "backup" }); ok = "Data tersalin ke Google Sheets."; }
  else return;
  if (!r.ok) { b.disabled = false; return toast(r.error || "Gagal.", "err"); }
  toast(ok, "ok"); if (b.id !== "bkp") load(); else b.disabled = false;
});
