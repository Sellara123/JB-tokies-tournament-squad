// Panel admin: ringkasan + grafik, verifikasi massal, edit tim, catatan, match (WO, tukar, reset), pengumuman, pengaturan, broadcast, audit, ekspor.
const C = window.JB, U = window.UI, { $, $$, esc, ic, toast, modal } = U, app = $("#app"), MS = ["Menunggu", "Live", "Selesai"];
const TABS = [["ov", "Ringkasan"], ["teams", "Tim"], ["matches", "Pertandingan"], ["perf", "Performa"], ["ann", "Pengumuman"], ["ui", "Banner & Popup"], ["set", "Pengaturan"], ["bc", "Broadcast"], ["vis", "Pengunjung"], ["act", "Aktivitas User"], ["kom", "Komunitas"], ["audit", "Audit"], ["tools", "Alat"]];
let D = null, N = {}, AU = null, tab = "ov", q = "", sf = "all", nf = "", sel = new Set();

Auth.init(u => {
  $("#gate").hidden = !!u;
  if (!u) { $("#alat").hidden = true; app.innerHTML = ""; $("#hd").innerHTML = ""; return Auth.btn($("#gbtn")); }
  $("#hd").innerHTML = `<span>${esc(u.name)}</span> <button class="btn ghost sm" id="lo">${ic("logout")} Keluar</button>`; $("#lo").onclick = () => Auth.out(); load();
});

async function load(keep) {
  if (!keep) app.innerHTML = U.skeleton(3);
  const m = await Auth.call({ action: "me" });
  if (!m.ok || !m.isAdmin) return app.innerHTML = `<div class="empty">${ic("lock")}<span>${esc(m.error || "Terdeteksi akun ini bukan admin.")}</span></div>`;
  const [a, n] = await Promise.all([Auth.call({ action: "admin" }), Auth.call({ action: "notes" })]);
  if (!a.ok) return app.innerHTML = `<div class="empty">${ic("alert")}<span>${esc(a.error)}</span></div>`;
  D = a; N = (n.ok && n.notes) || {}; render();
}
const cnt = s => D.teams.filter(t => t.status === s).length, digits = s => String(s || "").replace(/\D/g, "");
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const ago = iso => { if (!iso) return ""; const h = (Date.now() - new Date(iso)) / 36e5; return h < 1 ? "baru saja" : h < 24 ? Math.floor(h) + " jam lalu" : Math.floor(h / 24) + " hari lalu"; };
const flags = t => {                                         // penanda masalah per tim
  const f = [], o = D.teams.filter(x => x._row !== t._row);
  if (o.some(x => digits(x.phone) && digits(x.phone) === digits(t.phone))) f.push(["WA ganda", 1]);
  if (o.some(x => x.owner === t.owner)) f.push(["Email ganda", 1]);
  if (o.some(x => slug(x.team) === slug(t.team) || slug(x.tag) === slug(t.tag))) f.push(["Nama/tag mirip", 1]);
  if (!t.logo) f.push(["Tanpa logo"]); if ([1, 2, 3, 4].some(i => !t["p" + i + "Photo"])) f.push(["Foto kurang"]);
  if (t.status === "Pending" && t.created && Date.now() - new Date(t.created) > 48 * 36e5) f.push(["Pending >48 jam", 1]);
  return f;
};
const fl = t => flags(t).map(([x, b]) => `<span class="flag ${b ? "bad" : ""}">${x}</span>`).join("");

function render() {
  const live = D.matches.filter(m => m.status === "Live").length;
  app.innerHTML = `<div class="stat"><div><small>Pending</small>${cnt("Pending")}</div><div><small>Confirmed</small>${cnt("Confirmed")} / ${U.state.set.slots || C.SLOTS}</div><div><small>Rejected</small>${cnt("Rejected")}</div><div><small>Total tim</small>${D.teams.length}</div><div><small>Match live</small>${live}</div></div>
  <div class="tabs">${TABS.map(([k, t]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}">${t}</button>`).join("")}</div><div id="pane"></div>`;
  pane();
}
async function pane() {
  const p = $("#pane"); if (!p) return;
  $("#alat").hidden = tab !== "tools";
  if (tab === "audit") { p.innerHTML = U.skeleton(3); const r = await Auth.call({ action: "auditList" }); AU = r.ok ? r.rows : []; }
  if (tab === "perf") { p.innerHTML = "<div></div>"; return (await import("./perf.js")).admin(p.firstChild, window.Auth.saveStats); }
  if (tab === "vis" || tab === "act" || tab === "kom") { p.innerHTML = "<div></div>"; return (await import("./fitur.js")).admin(tab, p.firstChild).catch(() => p.textContent = "Gagal memuat. Publish firestore.rules terbaru."); }
  p.innerHTML = ({ ui: () => '<div id="bn"></div>', ov, teams, matches, ann, set, bc, audit, tools })[tab]();
  if (tab === "ov") charts();
}

// ---------- Ringkasan ----------
function ov() {
  const need = D.teams.filter(t => flags(t).some(x => x[1])).slice(0, 8), recent = D.teams.slice(0, 6), slots = U.state.set.slots || C.SLOTS;
  return `<div class="charts"><div class="panel"><h3>Status tim</h3><canvas id="c1"></canvas></div><div class="panel"><h3>Tim per negara</h3><canvas id="c2"></canvas></div><div class="panel"><h3>Pendaftar per hari</h3><canvas id="c3"></canvas></div></div>
  <div class="panel" style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><span>Kuota terisi</span><b>${cnt("Confirmed")} dari ${slots}</b></div><div class="bar"><i style="width:${Math.min(100, cnt("Confirmed") / slots * 100)}%"></i></div></div>
  <div class="two"><div class="panel"><h3>Perlu perhatian</h3>${need.length ? need.map(t => `<p style="margin:0 0 8px"><b>${esc(t.team)}</b> ${fl(t)}</p>`).join("") : '<p style="color:var(--mute)">Tidak ada masalah terdeteksi.</p>'}</div>
  <div class="panel"><h3>Pendaftar terbaru</h3>${recent.map(t => `<p style="margin:0 0 8px"><b>${esc(t.team)}</b> <span class="bd ${t.status}">${t.status}</span> <small style="color:var(--mute)">${ago(t.created)}</small></p>`).join("") || '<p style="color:var(--mute)">Belum ada.</p>'}</div></div>`;
}
function charts() {
  const fit = c => { const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; c.width = r.width * d; c.height = r.height * d; const x = c.getContext("2d"); if (!x) return [null, r.width, r.height]; x.scale(d, d); return [x, r.width, r.height]; };
  let [x, w, h] = fit($("#c1")); if (!x) return; const col = { Pending: "#c9a24b", Confirmed: "#4fbf6f", Rejected: "#e0342b" }, tot = D.teams.length || 1; let a = -Math.PI / 2;
  Object.keys(col).forEach(k => { const v = cnt(k) / tot * 6.2832; x.beginPath(); x.moveTo(h / 2, h / 2); x.arc(h / 2, h / 2, h / 2 - 8, a, a + v); x.fillStyle = col[k]; x.fill(); a += v; });
  x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(h / 2, h / 2, h / 4, 0, 6.2832); x.fill(); x.globalCompositeOperation = "source-over";
  x.font = "700 13px Barlow,Arial"; Object.keys(col).forEach((k, i) => { x.fillStyle = col[k]; x.fillRect(h + 10, 30 + i * 28, 12, 12); x.fillStyle = "#f1ebe0"; x.fillText(`${k}: ${cnt(k)}`, h + 30, 41 + i * 28); });
  [x, w, h] = fit($("#c2")); const nat = {}; D.teams.forEach(t => nat[t.nation] = (nat[t.nation] || 0) + 1); const rows = Object.entries(nat).sort((p, q2) => q2[1] - p[1]).slice(0, 6), mx = Math.max(1, ...rows.map(r => r[1]));
  x.font = "13px Barlow,Arial"; rows.forEach(([n, v], i) => { x.fillStyle = "#a39a8c"; x.fillText(n, 0, 20 + i * 28); x.fillStyle = "#e0342b"; x.fillRect(90, 8 + i * 28, (w - 130) * v / mx, 14); x.fillStyle = "#f1ebe0"; x.fillText(v, 96 + (w - 130) * v / mx, 20 + i * 28); });
  [x, w, h] = fit($("#c3")); const day = {}; D.teams.forEach(t => { if (t.created) { const k = t.created.slice(0, 10); day[k] = (day[k] || 0) + 1; } }); const ks = Object.keys(day).sort().slice(-14), my = Math.max(1, ...ks.map(k => day[k]));
  const px = i => 10 + (w - 20) * (ks.length < 2 ? .5 : i / (ks.length - 1)), py = k => h - 24 - (h - 44) * day[k] / my;
  x.strokeStyle = "#c9a24b"; x.lineWidth = 2; x.beginPath(); ks.forEach((k, i) => i ? x.lineTo(px(i), py(k)) : x.moveTo(px(i), py(k))); x.stroke();
  x.fillStyle = "#f1ebe0"; x.font = "11px Barlow,Arial"; ks.forEach((k, i) => { x.beginPath(); x.arc(px(i), py(k), 3, 0, 6.3); x.fill(); if (i % 2 === 0 || ks.length < 6) x.fillText(k.slice(5), px(i) - 12, h - 8); });
}

// ---------- Tim ----------
const visible = () => D.teams.filter(t => (sf === "all" || t.status === sf) && (!nf || t.nation === nf) && (t.team + t.tag + t.captain + t.owner + t.id + t.nation).toLowerCase().includes(q.toLowerCase()));
function teams() {
  const l = visible();
  return `<div class="toolbar"><input id="aq" type="search" placeholder="Cari tim, kapten, email, kode (tekan /)" value="${esc(q)}"><select id="af">${["all", "Pending", "Confirmed", "Rejected"].map(s => `<option value="${s}" ${s === sf ? "selected" : ""}>${s === "all" ? "Semua status" : s}</option>`).join("")}</select><select id="an"><option value="">Semua negara</option>${Object.keys(C.NATIONS).map(n => `<option ${n === nf ? "selected" : ""}>${esc(n)}</option>`).join("")}</select><span>${l.length} tim · ${sel.size} dipilih</span></div>
  <div class="toolbar"><button class="btn sm" data-bulk="Confirmed">${ic("check")} Confirm terpilih</button><button class="btn ghost sm" data-bulk="Rejected">${ic("x")} Reject terpilih</button><button class="btn ghost sm" data-bulk="Pending">Pending terpilih</button><button class="btn ghost sm" data-all>${ic("list")} Pilih semua</button></div>
  <div class="tb"><table><tr><th></th><th>Kode</th><th>Tim</th><th>Negara</th><th>Kapten</th><th>WhatsApp</th><th>Akun</th><th>Status</th><th>Aksi</th></tr>${l.map(t => `<tr><td><input type="checkbox" data-sel="${t._row}" ${sel.has(t._row) ? "checked" : ""}></td><td>${esc(t.id)}</td><td>${t.logo ? `<img src="${esc(t.logo)}" alt="" width="32" height="32" style="object-fit:contain;vertical-align:middle"> ` : ""}<b>${esc(t.team)}</b> [${esc(t.tag)}] ${fl(t)}</td><td>${esc(t.nation)}</td><td>${esc(t.captain)}</td><td><a href="https://wa.me/${digits(t.phone).replace(/^0/, "62")}" target="_blank" rel="noopener">${esc(t.phone)}</a></td><td>${esc(t.owner)}</td><td><span class="bd ${t.status}">${t.status}</span></td>
   <td><button class="btn ghost sm" data-d="${t._row}">${ic("eye")} Detail</button> <button class="btn sm" data-st="Confirmed" data-r="${t._row}">Confirm</button> <button class="btn ghost sm" data-st="Rejected" data-r="${t._row}">Reject</button> <button class="btn ghost sm" data-st="Pending" data-r="${t._row}">Pending</button> <button class="btn ghost sm" data-del="${t._row}" title="Hapus">${ic("trash")}</button></td></tr>`).join("") || '<tr><td colspan="9">Tidak ada tim.</td></tr>'}</table></div>`;
}
const waMsg = (t, k) => `*${C.NAME}*\n\nHalo *${t.captain}*,\nTim: *${t.team}*\nKode: ${t.id}\n\n${{ ok: "Tim kalian sudah *Confirmed*. Pantau jadwal di situs.", no: "Data tim perlu diperbaiki. Mohon cek dashboard dan email.", rm: "Pengingat: hadir *15 menit* sebelum jadwal match." }[k]}\n\nSalam,\n*Panitia JB Tokies*`;
function detail(t) {
  const n = N[t._row] || {}, ck = n.checks || {}, pl = [1, 2, 3, 4, 5, 6].map(i => ({ n: t["p" + i + "Name"], id: t["p" + i + "Id"], ph: t["p" + i + "Photo"] }));
  const m = modal(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px"><div class="lg" style="width:64px;height:64px;${t.logo ? `background-image:url('${esc(t.logo)}')` : ""}"></div><div><h3 style="margin:0">${esc(t.team)} [${esc(t.tag)}]</h3><span class="bd ${t.status}">${t.status}</span> ${fl(t)}</div></div>
  <dl class="kv"><dt>Kode</dt><dd>${esc(t.id)}</dd><dt>Negara / kota</dt><dd>${esc(t.nation)} · ${esc(t.city)}</dd><dt>Akun / email</dt><dd>${esc(t.owner)}</dd><dt>Manager</dt><dd>${esc(t.managers) || "–"}</dd><dt>Daftar</dt><dd>${t.created ? new Date(t.created).toLocaleString("id-ID") + " (" + ago(t.created) + ")" : "–"}</dd><dt>Catatan tim</dt><dd>${esc(t.note) || "–"}</dd></dl>
  <h3 style="margin:16px 0 8px;font-size:1.2rem;color:var(--brass)">Edit data (admin)</h3>
  <form id="ef" style="gap:8px" data-row="${t._row}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label class="f">Kapten<input name="captain" value="${esc(t.captain)}"></label><label class="f">WhatsApp<input name="phone" value="${esc(t.phone)}"></label><label class="f">Kota<input name="city" value="${esc(t.city)}"></label><label class="f">Discord<input name="discord" value="${esc(t.discord)}"></label></div>
  ${pl.map((p, i) => `<div class="pl" style="grid-template-columns:44px 1fr 1fr"><span class="up has" style="width:44px;height:44px;${p.ph ? `background-image:url('${esc(p.ph)}')` : ""}"></span><input name="p${i + 1}Name" value="${esc(p.n)}" placeholder="Nama ${i + 1}"><input name="p${i + 1}Id" value="${esc(p.id)}" placeholder="ID game"></div>`).join("")}
  <div><button class="btn sm" type="submit">${ic("check")} Simpan perubahan</button></div></form>
  <h3 style="margin:16px 0 8px;font-size:1.2rem;color:var(--brass)">Checklist verifikasi dan catatan internal</h3>
  <div style="display:grid;gap:6px"><label><input type="checkbox" data-ck="id" ${ck.id ? "checked" : ""}> ID game valid</label><label><input type="checkbox" data-ck="foto" ${ck.foto ? "checked" : ""}> Foto pemain layak</label><label><input type="checkbox" data-ck="logo" ${ck.logo ? "checked" : ""}> Logo layak</label><label><input type="checkbox" data-ck="kontak" ${ck.kontak ? "checked" : ""}> Kontak sudah dihubungi</label></div>
  <textarea id="nt" rows="3" placeholder="Catatan internal (tidak terlihat tim)" style="margin-top:8px">${esc(n.note || "")}</textarea><div style="margin-top:8px"><button class="btn ghost sm" id="sn" type="button">${ic("check")} Simpan catatan</button></div>
  <h3 style="margin:16px 0 8px;font-size:1.2rem;color:var(--brass)">Pesan cepat WhatsApp</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${[["ok", "Confirmed"], ["no", "Perbaikan data"], ["rm", "Pengingat"]].map(([k, l]) => `<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/${digits(t.phone).replace(/^0/, "62")}?text=${encodeURIComponent(waMsg(t, k))}">${ic("whatsapp")} ${l}</a>`).join("")}<button class="btn ghost sm" type="button" data-copy="${esc(t.owner)}">${ic("copy")} Salin email</button></div>
  <p style="margin-top:16px"><button class="btn ghost sm" type="button" data-close>Tutup</button></p>`);
  m.querySelector("#ef").addEventListener("submit", async e => { e.preventDefault(); const d = { action: "adminEditTeam", row: t._row }; new FormData(e.target).forEach((v, k) => d[k] = v); const r = await Auth.call(d); if (!r.ok) return toast(r.error, "err"); toast("Data tim diperbarui.", "ok"); m.remove(); load(true); });
  m.querySelector("#sn").onclick = async () => { const checks = {}; m.querySelectorAll("[data-ck]").forEach(c => checks[c.dataset.ck] = c.checked); const note = m.querySelector("#nt").value, r = await Auth.call({ action: "saveNote", row: t._row, note, checks }); toast(r.ok ? "Catatan tersimpan." : r.error, r.ok ? "ok" : "err"); if (r.ok) N[t._row] = { note, checks }; };
  m.addEventListener("click", async e => { const c = e.target.closest("[data-copy]"); if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); toast("Disalin.", "ok"); } catch { toast("Gagal menyalin.", "err"); } } });
}

// ---------- Pertandingan ----------
const rl = (r, n) => ({ 0: "Final", 1: "Semifinal", 2: "Perempat final", 3: "16 besar", 4: "32 besar" })[n - r] || "Babak " + r;
function matches() {
  const n = Math.max(0, ...D.matches.map(m => +m.round)), r1 = D.matches.filter(m => m.round === 1 && m.status === "Menunggu" && m.teamA !== "BYE" && m.teamB !== "BYE");
  const opts = r1.flatMap(m => [["A", m.teamA], ["B", m.teamB]].map(([s, t]) => `<option value="${m._row}|${s}">#${m.match} ${esc(t || "–")}</option>`)).join("");
  return `<div class="toolbar"><button class="btn sm" id="gb">${ic("bracket")} Buat bracket dari tim Confirmed</button><span>Bracket lama ditimpa. Tim diacak, BYE otomatis lolos.</span></div>
  ${r1.length ? `<div class="toolbar"><span>Tukar tim babak 1:</span><select id="sw1">${opts}</select><select id="sw2">${opts}</select><button class="btn ghost sm" id="swp">${ic("refresh")} Tukar</button></div>` : ""}
  <div class="tb"><table><tr><th>Babak</th><th>#</th><th>Tim A</th><th>Skor A</th><th>Skor B</th><th>Tim B</th><th>Jadwal</th><th>Status</th><th></th></tr>${D.matches.map(m => { const by = m.teamA === "BYE" || m.teamB === "BYE", ok = m.teamA && m.teamB && !by;
    return `<tr data-m="${m._row}"><td>${rl(m.round, n)}</td><td>${m.match}</td><td>${esc(m.teamA) || "–"}</td><td><input type="number" min="0" max="9" value="${m.scoreA}" ${by ? "disabled" : ""}></td><td><input type="number" min="0" max="9" value="${m.scoreB}" ${by ? "disabled" : ""}></td><td>${esc(m.teamB) || "–"}</td>
     <td><input type="datetime-local" value="${esc(m.time || "")}" ${by ? "disabled" : ""}></td><td><select ${by ? "disabled" : ""}>${MS.map(s => `<option ${s === m.status ? "selected" : ""}>${s}</option>`).join("")}</select></td><td>${by ? "BYE" : `<button class="btn sm" data-sm>${ic("check")}</button> ${ok ? `<button class="btn ghost sm" data-wo="A" title="WO: A menang">WO A</button><button class="btn ghost sm" data-wo="B" title="WO: B menang">WO B</button><button class="btn ghost sm" data-rs title="Reset">${ic("refresh")}</button>` : ""}`}</td></tr>`; }).join("") || '<tr><td colspan="9">Belum ada bracket.</td></tr>'}</table></div>`;
}

// ---------- Pengumuman, pengaturan, broadcast, audit, alat ----------
function ann() {
  return `<form id="af2" style="margin-bottom:20px"><fieldset><legend>Pengumuman baru</legend><label class="f">Judul<input name="title" required maxlength="90"></label><label class="f">Jenis<select name="level"><option value="info">Info</option><option value="penting">Penting</option><option value="sukses">Kabar baik</option></select></label><label class="f" style="grid-column:1/-1">Isi<textarea name="body" rows="3" maxlength="1200"></textarea></label><label><input type="checkbox" name="pinned"> Sematkan sebagai banner di semua halaman</label></fieldset><div><button class="btn sm" type="submit">${ic("check")} Terbitkan</button></div></form>
  ${U.state.ann.map(a => `<div class="panel" style="margin-bottom:10px"><b>${esc(a.title)}</b> ${a.pinned ? '<span class="flag">Disematkan</span>' : ""}<p style="color:var(--mute);margin:.3em 0">${esc(a.body)}</p><button class="btn ghost sm" data-da="${a.id}">${ic("trash")} Hapus</button></div>`).join("") || '<p class="empty">Belum ada pengumuman.</p>'}`;
}
function set() {
  const s = U.state.set;
  return `<form id="sf" class="panel" style="gap:12px"><label><input type="checkbox" name="regOpen" ${s.regOpen === true ? "checked" : ""}> Paksa pendaftaran DIBUKA (abaikan tanggal tutup)</label><label><input type="checkbox" name="close" ${s.regOpen === false ? "checked" : ""}> Tutup pendaftaran sekarang</label><label><input type="checkbox" name="maintenance" ${s.maintenance ? "checked" : ""}> Mode pemeliharaan (layar terkunci untuk pengunjung)</label><label class="f">Selesai pemeliharaan (WIB)<input type="datetime-local" name="maintenanceUntil" value="${esc((s.maintenanceUntil || "").slice(0, 16))}"></label><label class="f">Pesan pemeliharaan<input name="maintenanceMsg" maxlength="200" value="${esc(s.maintenanceMsg || "")}" placeholder="Kami sedang memperbaiki website."></label>
  <label class="f">Kuota tim<input name="slots" type="number" min="2" max="128" value="${s.slots || C.SLOTS}"></label><label class="f">Link siaran langsung<input name="streamUrl" value="${esc(s.streamUrl || "")}" placeholder="https://youtube.com/..."></label><label class="f">Catatan di banner LIVE<input name="liveNote" value="${esc(s.liveNote || "")}" maxlength="120"></label><label class="f">Nama MVP (tampil di hall of fame)<input name="mvp" value="${esc(s.mvp || "")}" maxlength="60"></label>
  <div><button class="btn sm" type="submit">${ic("check")} Simpan pengaturan</button> <span style="color:var(--mute)">Perubahan tampil langsung di semua pengunjung.</span></div></form>`;
}
const bc = () => `<form id="bf" class="panel" style="gap:12px"><label class="f">Penerima<select name="group"><option value="confirmed">Kapten tim Confirmed</option><option value="pending">Kapten tim Pending</option><option value="rejected">Kapten tim Rejected</option><option value="all">Semua kapten</option></select></label><label class="f">Subjek<input name="subject" required maxlength="120"></label><label class="f">Isi pesan<textarea name="body" rows="6" required maxlength="3000"></textarea></label><div><button class="btn sm" type="submit">${ic("mail")} Kirim email</button> <span style="color:var(--mute)">Kuota email Google gratis 100 per hari. Pengiriman tercatat di sheet Log.</span></div></form>`;
const audit = () => `<div class="tb"><table><tr><th>Waktu</th><th>Admin</th><th>Aksi</th><th>Target</th><th>Detail</th></tr>${(AU || []).map(a => `<tr><td>${a.t ? new Date(a.t).toLocaleString("id-ID") : ""}</td><td>${esc(a.by)}</td><td>${esc(a.action)}</td><td>${esc(a.target)}</td><td style="white-space:normal">${esc(a.detail)}</td></tr>`).join("") || '<tr><td colspan="5">Belum ada catatan.</td></tr>'}</table></div>`;
const tools = () => `<div class="two"><div class="panel"><h3>Sinkron ke Google Sheets</h3><p style="color:var(--mute)">Data tim, pemain, dan match otomatis masuk Sheets setiap ada perubahan. Tombol ini membangun ulang seluruh spreadsheet dari Firestore.</p><button class="btn sm" id="bkp">${ic("sheet")} Sinkron penuh sekarang</button></div>
  <div class="panel"><h3>Ekspor dan cetak</h3><p style="color:var(--mute)">Jaga kerahasiaan file ekspor, berisi kontak peserta.</p><button class="btn ghost sm" id="csv">${ic("download")} CSV tim</button> <button class="btn ghost sm" id="prt">${ic("list")} Cetak daftar tim</button></div></div>
  <div class="panel" style="margin-top:20px"><h3>Pintasan keyboard</h3><p><span class="kbd">/</span> cari tim · <span class="kbd">1</span> sampai <span class="kbd">8</span> pindah tab · <span class="kbd">Esc</span> tutup dialog</p></div>
  <div class="panel" style="margin-top:20px"><h3>Checklist hari H</h3><ul class="check"><li>${ic("check-c")}Semua tim Pending sudah diputuskan beserta catatan.</li><li>${ic("check-c")}Bracket dibuat setelah pendaftaran ditutup dan kuota final.</li><li>${ic("check-c")}Jadwal tiap match diisi agar tampil di Jadwal dan kalender peserta.</li><li>${ic("check-c")}Tandai Live saat mulai, isi skor, lalu Selesai agar pemenang naik otomatis.</li><li>${ic("check-c")}Kirim pengumuman tersemat untuk perubahan jadwal.</li></ul></div>`;

const dl = (txt, name, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + txt], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const csv = () => {
  const H = ["id", "status", "team", "tag", "nation", "city", "captain", "phone", "email", "discord", "owner", "managers", "p1Name", "p1Id", "p2Name", "p2Id", "p3Name", "p3Id", "p4Name", "p4Id", "p5Name", "p5Id", "p6Name", "p6Id"];
  const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  dl([H.join(","), ...D.teams.map(t => H.map(h => cell(t[h])).join(","))].join("\n"), "teams.csv", "text/csv");
};

// ---------- Event ----------
app.addEventListener("input", e => { if (e.target.id === "aq") { q = e.target.value; const pos = q.length; $("#pane").innerHTML = teams(); const n = $("#aq"); n.focus(); n.setSelectionRange(pos, pos); } });
app.addEventListener("change", e => {
  const t = e.target; if (t.id === "af") { sf = t.value; $("#pane").innerHTML = teams(); } else if (t.id === "an") { nf = t.value; $("#pane").innerHTML = teams(); }
  else if (t.dataset.sel) t.checked ? sel.add(t.dataset.sel) : sel.delete(t.dataset.sel);
});
app.addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target, fd = new FormData(f); let r, ok = "Tersimpan.";
  if (f.id === "af2") { r = await Auth.call({ action: "announce", title: fd.get("title"), body: fd.get("body"), level: fd.get("level"), pinned: fd.get("pinned") === "on" }); ok = "Pengumuman terbit."; if (r.ok) f.reset(); }
  else if (f.id === "sf") { const open = fd.get("regOpen") === "on", close = fd.get("close") === "on"; if (open && close) return toast("Pilih salah satu: paksa buka atau tutup.", "err"); r = await Auth.call({ action: "saveSettings", regOpen: open ? "open" : close ? "closed" : "auto", maintenance: fd.get("maintenance") === "on", maintenanceUntil: fd.get("maintenanceUntil") ? fd.get("maintenanceUntil") + "+07:00" : "", maintenanceMsg: fd.get("maintenanceMsg"), slots: fd.get("slots"), streamUrl: fd.get("streamUrl"), liveNote: fd.get("liveNote"), mvp: fd.get("mvp") }); ok = "Pengaturan disimpan."; }
  else if (f.id === "bf") { if (!confirm("Kirim email ke semua penerima terpilih?")) return; const b = f.querySelector("button"); b.disabled = true; r = await Auth.call({ action: "broadcast", group: fd.get("group"), subject: fd.get("subject"), body: fd.get("body") }); b.disabled = false; ok = r.ok ? `Terkirim ke ${r.sent} penerima.` : ""; if (r.ok) f.reset(); }
  else return;
  if (!r.ok) return toast(r.error || "Gagal.", "err"); toast(ok, "ok");
});
app.addEventListener("click", async e => {
  const tb = e.target.closest("[data-tab]"); if (tb) { tab = tb.dataset.tab; return render(); }
  const b = e.target.closest("button"); if (!b) return; let r, ok = "";
  if (b.dataset.d) return detail(D.teams.find(t => t._row === b.dataset.d));
  if (b.id === "csv") return csv(); if (b.id === "json") return dl(JSON.stringify(D, null, 2), "turnamen.json", "application/json"); if (b.id === "prt") return print();
  if (b.hasAttribute("data-all")) { visible().forEach(t => sel.add(t._row)); return $("#pane").innerHTML = teams(); }
  if (b.dataset.bulk) { if (!sel.size) return toast("Pilih tim lebih dulu.", "err"); const note = prompt(`Catatan untuk ${sel.size} tim (opsional):`); if (note === null) return; b.disabled = true; r = await Auth.call({ action: "bulkStatus", rows: [...sel], status: b.dataset.bulk, note }); ok = `${sel.size} tim diperbarui.`; if (r.ok) sel.clear(); }
  else if (b.dataset.st) { const note = prompt("Catatan untuk tim (opsional, ikut dikirim lewat email):"); if (note === null) return; b.disabled = true; r = await Auth.call({ action: "setStatus", row: b.dataset.r, status: b.dataset.st, note }); ok = "Status diperbarui dan email dikirim."; }
  else if (b.dataset.del) { const t = D.teams.find(x => x._row === b.dataset.del); if (!confirm(`Hapus permanen tim "${t.team}"? Roster dan klaim ID game ikut dihapus.`)) return; r = await Auth.call({ action: "deleteTeam", row: b.dataset.del }); ok = "Tim dihapus."; }
  else if (b.hasAttribute("data-sm")) { const tr = b.closest("tr"), i = tr.querySelectorAll("input"); b.disabled = true; r = await Auth.call({ action: "setMatch", row: tr.dataset.m, scoreA: i[0].value, scoreB: i[1].value, time: i[2].value, status: tr.querySelector("select").value }); ok = "Match tersimpan."; }
  else if (b.dataset.wo) { if (!confirm("Tetapkan kemenangan walkover?")) return; r = await Auth.call({ action: "walkover", row: b.closest("tr").dataset.m, side: b.dataset.wo }); ok = "Walkover dicatat."; }
  else if (b.hasAttribute("data-rs")) { if (!confirm("Reset skor dan status match ini?")) return; r = await Auth.call({ action: "resetMatch", row: b.closest("tr").dataset.m }); ok = "Match direset."; }
  else if (b.id === "swp") { r = await Auth.call({ action: "swapTeams", a: $("#sw1").value, b: $("#sw2").value }); ok = "Tim ditukar."; }
  else if (b.id === "gb") { if (!confirm("Bracket lama akan ditimpa dan semua skor hilang. Lanjut?")) return; b.disabled = true; r = await Auth.call({ action: "bracket" }); ok = r.ok ? `Bracket dibuat: ${r.teams} tim, ${r.slots} slot.` : ""; }
  else if (b.dataset.da) { if (!confirm("Hapus pengumuman ini?")) return; r = await Auth.call({ action: "delAnnounce", id: b.dataset.da }); ok = "Pengumuman dihapus."; if (r.ok) { toast(ok, "ok"); return setTimeout(pane, 700); } }
  else if (b.id === "bkp") { b.disabled = true; toast("Menyinkronkan ke Sheets..."); r = await Auth.call({ action: "sheetSync" }); b.disabled = false; if (r.ok) return toast(`Sheets diperbarui: ${r.teams} tim, ${r.players} pemain, ${r.matches} match.`, "ok"); }
  else return;
  if (!r.ok) { b.disabled = false; return toast(r.error || "Gagal.", "err"); }
  toast(ok, "ok"); load(true);
});
document.addEventListener("keydown", e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || !D) return;
  if (e.key === "/") { e.preventDefault(); tab = "teams"; render(); const i = $("#aq"); i && i.focus(); }
  else if (/^[1-9]$/.test(e.key)) { tab = TABS[+e.key - 1][0]; render(); }
});
document.addEventListener("jb-data", () => { if (D && (tab === "ann" || tab === "set")) { const act = document.activeElement; if (!act || !/INPUT|TEXTAREA|SELECT/.test(act.tagName)) pane(); } });

// Real-time: muat ulang saat data tim berubah (tidak mengganggu saat mengetik)
let rtOn = false, rtT;
const rtStart = () => { if (rtOn || !D) return; rtOn = true; let first = true;
  Auth.watch("teams", () => { if (first) return void (first = false); clearTimeout(rtT); const go = () => { const el = document.activeElement; if (el && /INPUT|TEXTAREA|SELECT/.test(el.tagName)) return void (rtT = setTimeout(go, 3000)); load(true); }; rtT = setTimeout(go, 600); }, () => { rtOn = false; }); };
document.addEventListener("click", rtStart); setTimeout(rtStart, 2500);
