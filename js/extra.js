/* Fitur tambahan panel admin. File berdiri sendiri: hanya MEMBACA Firestore,
   kecuali "Pulihkan yang hilang" yang hanya MENAMBAH dokumen yang belum ada. */
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, getDocs, setDoc, Timestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COLS = ["teams", "public", "claims", "matches", "announcements", "settings", "admin_notes"];
const J = window.JB || {}, NAME = J.NAME || "Warzone Rivals", SLOTS = J.SLOTS || 32;
let db, D = {}, FILE = null, box, out, timer;
const F = [], add = (g, n, fn) => F.push({ g, n, fn });
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const T = () => [...(D.teams || [])].sort((a, b) => String(a.team).localeCompare(b.team));
const M = () => D.matches || [];
const conf = () => T().filter(t => t.status === "Confirmed");
const P = () => T().flatMap(t => (t.players || []).map((p, i) => ({ t, p, i })));
const today = (n = 0) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE");
const wib = t => String(t || "belum dijadwalkan").replace("T", " ");
const mline = m => `${m._id.toUpperCase()} | ${m.teamA || "-"} vs ${m.teamB || "-"} | ${wib(m.time)}`;
const rline = m => `${m.teamA} ${m.scoreA}-${m.scoreB} ${m.teamB}`;
const done = () => M().filter(m => m.status === "Selesai"), left = () => M().filter(m => m.status !== "Selesai");

const show = (title, lines) => { out.value = `${title} (${lines.length})\n${lines.join("\n") || "Tidak ada."}`; out.scrollIntoView({ block: "nearest" }); };
const text = async (title, lines) => { show(title, lines); try { await navigator.clipboard.writeText(lines.join("\n")); out.value += "\n\nTersalin."; } catch { out.select(); } };
const save = (name, data, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
const csv = (name, head, rows) => { save(`${name}-${today()}.csv`, "\ufeff" + [head, ...rows].map(r => r.map(cell).join(",")).join("\r\n"), "text/csv"); show("Diunduh " + name, rows.map(r => r.join(" | "))); };

async function load() {
  const res = await Promise.allSettled(COLS.map(c => getDocs(collection(db, c))));
  const bad = [];
  res.forEach((r, i) => r.status === "fulfilled" ? D[COLS[i]] = r.value.docs.map(d => ({ _id: d.id, ...d.data() })) : bad.push(COLS[i]));
  if (bad.length) show("Koleksi gagal dibaca (tidak ikut backup)", bad);
  return bad;
}

/* ---------- Format backup (sama dengan backup lama) ---------- */
function json(data) {
  return JSON.stringify({ app: "warzone-rivals", at: new Date().toISOString(), data }, function (k, v) { const raw = this[k]; return raw instanceof Timestamp ? { __ts: raw.toMillis() } : v; });
}
const parse = s => JSON.parse(s, (k, v) => v && v.__ts !== undefined ? Timestamp.fromMillis(v.__ts) : v);
async function backup(cols, label) {
  const bad = await load(), data = {}; cols.filter(c => !bad.includes(c)).forEach(c => data[c] = D[c]);
  save(`backup-${label}-${today()}.json`, json(data), "application/json");
  localStorage.setItem("jb_last_backup", new Date().toLocaleString("id-ID"));
  show(bad.length ? "Backup TIDAK lengkap" : "Backup tersimpan", Object.keys(data).map(c => `${c}: ${data[c].length}`).concat(bad.map(c => "GAGAL: " + c)));
}
add("Export", "Backup lengkap", () => backup(COLS, "lengkap"));
COLS.forEach(c => add("Export", "Backup " + c, () => backup([c], c)));
add("Export", "Backup tanpa logo dan foto", () => {
  const data = { ...D, teams: T().map(({ logo, players, ...t }) => ({ ...t, players: (players || []).map(({ photo, ...p }) => p) })) };
  delete data.public; save(`backup-ringan-${today()}.json`, json(data), "application/json"); show("Backup ringan (arsip saja, jangan dipakai memulihkan)", []);
});

/* ---------- Web cadangan: satu file HTML, tanpa Firebase ---------- */
const page = (title, body) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(title)}</title><style>body{font-family:system-ui,sans-serif;margin:20px;background:#fff;color:#111}h1{font-size:1.4rem}h2{font-size:1.1rem;margin-top:24px}.s{overflow-x:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;text-align:left}img{width:36px;height:36px;object-fit:cover}.pg{break-after:page}.c{text-align:center;border:6px double #111;padding:48px 16px}</style></head><body><h1>${E(title)}</h1>${body}</body></html>`;
const table = (head, rows) => `<div class="s"><table><tr>${head.map(h => `<th>${E(h)}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${E(v)}</td>`).join("")}</tr>`).join("")}</table></div>`;
function site(data) {
  const teams = (data.teams || []).filter(t => t.status === "Confirmed"), ms = data.matches || [];
  return page(NAME, `<p>Halaman cadangan. Data per ${E(new Date().toLocaleString("id-ID"))}.</p>
  <h2>Pengumuman</h2>${(data.announcements || []).map(a => `<p><b>${E(a.title)}</b><br>${E(a.body)}</p>`).join("") || "<p>Belum ada.</p>"}
  <h2>Jadwal dan hasil</h2>${table(["Match", "Tim A", "Skor", "Tim B", "Jadwal", "Status"], ms.map(m => [m._id, m.teamA, `${m.scoreA ?? ""} - ${m.scoreB ?? ""}`, m.teamB, wib(m.time), m.status]))}
  <h2>Daftar tim</h2>${teams.map(t => `<h3>${/^(https:|data:image)/.test(t.logo || "") ? `<img src="${E(t.logo)}" alt=""> ` : ""}${E(t.team)} [${E(t.tag)}]</h3><p>${(t.players || []).map(p => E(p.name)).join(", ")}</p>`).join("")}`);
}
const full = data => page("Arsip panitia (RAHASIA)", table(["Tim", "Status", "Kapten", "WhatsApp", "Email", "Pemain (ID)"], (data.teams || []).map(t => [t.team, t.status, t.captain, t.phone, t.email, (t.players || []).map(p => `${p.name} (${p.id})`).join(", ")])));
add("Web cadangan", "Unduh web cadangan publik", async () => { const bad = await load(); if (bad.some(c => ["teams", "matches", "announcements"].includes(c))) return; save("index.html", site(D), "text/html"); show("index.html siap di-upload (tanpa nomor HP dan email)", []); });
add("Web cadangan", "Arsip offline panitia", () => save(`arsip-panitia-${today()}.html`, full(D), "text/html"));
add("Web cadangan", "Data publik JSON", () => save("publik.json", JSON.stringify({ teams: D.public, matches: D.matches }, null, 1), "application/json"));
add("Web cadangan", "Backup otomatis 30 menit: nyala/mati", () => {
  if (timer) { clearInterval(timer); timer = 0; return show("Backup otomatis MATI", []); }
  timer = setInterval(() => backup(COLS, "otomatis").catch(e => show("Gagal", [e.message])), 18e5); show("Backup otomatis NYALA selama tab ini terbuka", []);
});
add("Web cadangan", "Kapan backup terakhir", () => show("Backup terakhir di browser ini", [localStorage.getItem("jb_last_backup") || "Belum pernah"]));

/* ---------- Import: baca file backup ---------- */
const need = () => { if (!FILE) throw new Error("Pilih file backup dulu (tombol Pilih file backup)."); return FILE.data; };
const stable = v => v instanceof Timestamp ? String(v.toMillis()) : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => k + ":" + stable(v[k])).join() + "}" : JSON.stringify(v);
const diff = fn => COLS.flatMap(c => { const a = need()[c]; if (!a) return []; const now = new Map((D[c] || []).map(x => [x._id, x])); return fn(c, a, now); });
add("Import", "Pilih file backup", () => box.querySelector("#xt-file").click());
add("Import", "Cek isi file", () => show("Isi file tanggal " + FILE?.at, Object.entries(need()).map(([c, l]) => `${c}: ${l.length}`)));
add("Import", "Data hilang dibanding file", async () => { await load(); show("Ada di file, tidak ada sekarang", diff((c, a, now) => a.filter(x => !now.has(x._id)).map(x => `${c}/${x._id} ${x.team || ""}`))); });
add("Import", "Data baru sejak backup", async () => { await load(); show("Ada sekarang, tidak ada di file", diff((c, a) => { const ids = new Set(a.map(x => x._id)); return (D[c] || []).filter(x => !ids.has(x._id)).map(x => `${c}/${x._id} ${x.team || ""}`); })); });
add("Import", "Data berubah sejak backup", async () => { await load(); show("Isinya berbeda", diff((c, a, now) => a.filter(x => now.has(x._id) && stable(x) !== stable(now.get(x._id))).map(x => `${c}/${x._id} ${x.team || ""}`))); });
add("Import", "Daftar tim dalam file", () => show("Tim di file", (need().teams || []).map(t => `${t.team} [${t.tag}] ${t.status}`)));
add("Import", "Web cadangan dari file", () => save("index.html", site(need()), "text/html"));
add("Import", "Arsip panitia dari file", () => save("arsip-dari-file.html", full(need()), "text/html"));
async function missing(cols) {
  const data = need(), bad = await load(), log = [];
  if (!confirm("Tambahkan data yang hilang dari backup " + FILE.at + "? Data yang sudah ada tidak diubah.")) return;
  for (const c of cols) {
    if (bad.includes(c)) { log.push(c + ": dilewati, gagal dibaca"); continue; }
    const ids = new Set((D[c] || []).map(x => x._id)); let ok = 0, no = 0;
    for (const { _id, ...d } of data[c] || []) if (!ids.has(_id)) try { await setDoc(doc(db, c, _id), d); ok++; } catch { no++; }
    log.push(`${c}: ${ok} ditambahkan${no ? `, ${no} ditolak` : ""}`);
  }
  await load(); show("Hasil pemulihan", log);
}
add("Import", "Pulihkan semua yang hilang", () => missing(COLS));
COLS.forEach(c => add("Import", "Pulihkan hilang: " + c, () => missing([c])));

/* ---------- Dokumen cetak (file HTML, buka lalu Ctrl+P) ---------- */
const print = (name, body) => { save(name.replace(/ /g, "-") + ".html", page(name, body), "text/html"); show("Diunduh, buka lalu cetak: " + name, []); };
const doc_ = (n, fn) => add("Cetak", n, () => print(n, fn()));
doc_("Daftar tim", () => table(["No", "Tim", "Tag", "Kota"], conf().map((t, i) => [i + 1, t.team, t.tag, t.city])));
doc_("Lembar check-in", () => table(["Tim", "Kapten", "Jam hadir", "Tanda tangan"], conf().map(t => [t.team, t.captain, "", ""])));
doc_("Lembar skor", () => table(["Match", "Tim A", "Skor A", "Skor B", "Tim B", "Wasit"], left().map(m => [m._id, m.teamA, "", "", m.teamB, ""])));
doc_("Roster per tim", () => conf().map(t => `<h2>${E(t.team)}</h2>${table(["No", "Nama", "ID game"], (t.players || []).map((p, i) => [i + 1, p.name, p.id]))}`).join(""));
doc_("Kartu pemain", () => table(["Nama", "Tim", "ID game"], P().filter(x => x.t.status === "Confirmed").map(x => [x.p.name, x.t.team, x.p.id])));
doc_("Jadwal cetak", () => table(["Match", "Tim A", "Tim B", "Waktu"], left().map(m => [m._id, m.teamA, m.teamB, wib(m.time)])));
doc_("Hasil cetak", () => table(["Match", "Hasil"], done().map(m => [m._id, rline(m)])));
doc_("Sertifikat peserta", () => P().filter(x => x.t.status === "Confirmed").map(x => `<div class="c pg"><h2>Sertifikat Peserta</h2><h1>${E(x.p.name)}</h1><p>Tim ${E(x.t.team)}<br>${E(NAME)}</p></div>`).join(""));
doc_("Sertifikat tim", () => conf().map(t => `<div class="c pg"><h2>Piagam Penghargaan</h2><h1>${E(t.team)}</h1><p>${E(NAME)}</p></div>`).join(""));
doc_("Tanda terima pendaftaran", () => T().map(t => `<h2>${E(t.team)}</h2><p>Kapten: ${E(t.captain)}<br>Status: ${E(t.status)}</p>`).join(""));

/* ---------- Teks grup ---------- */
const msg = (n, fn) => add("Teks grup", n, () => text(n, fn()));
msg("Jadwal hari ini", () => left().filter(m => String(m.time).startsWith(today())).map(mline));
msg("Jadwal besok", () => left().filter(m => String(m.time).startsWith(today(1))).map(mline));
msg("Match sedang live", () => M().filter(m => m.status === "Live").map(mline));
msg("Lima match berikutnya", () => left().filter(m => m.time).sort((a, b) => String(a.time).localeCompare(b.time)).slice(0, 5).map(mline));
msg("Lima hasil terakhir", () => done().slice(-5).map(rline));
msg("Tim belum diverifikasi", () => T().filter(t => t.status === "Pending").map(t => t.team));
msg("Ajakan daftar", () => [`*${NAME}*`, `Sisa ${Math.max(0, SLOTS - conf().length)} slot. Daftar di ${location.origin}`]);
msg("Aturan check-in", () => [`*${NAME}*`, "Hadir 15 menit sebelum match.", "Kapten balas HADIR di grup."]);
msg("Tim lolos verifikasi", () => conf().map((t, i) => `${i + 1}. ${t.team}`));
msg("Mention kapten", () => conf().map(t => `${t.captain} (${t.team})`));

/* ---------- CSV tambahan ---------- */
const sheet = (n, head, fn) => add("CSV", n, () => csv(n.replace(/ /g, "-"), head, fn()));
sheet("Pemain inti", ["Tim", "Nama", "ID"], () => P().filter(x => x.i < 4).map(x => [x.t.team, x.p.name, x.p.id]));
sheet("Pemain cadangan", ["Tim", "Nama", "ID"], () => P().filter(x => x.i >= 4).map(x => [x.t.team, x.p.name, x.p.id]));
sheet("Check-in", ["Tim", "Kapten", "Hadir"], () => conf().map(t => [t.team, t.captain, ""]));
sheet("Pengumuman", ["Judul", "Isi"], () => (D.announcements || []).map(a => [a.title, a.body]));
sheet("Catatan admin", ["ID", "Catatan"], () => (D.admin_notes || []).map(n => [n._id, n.note]));
add("CSV", "Kalender jadwal (ICS)", () => {
  const z = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const ev = M().filter(m => m.time).map(m => `BEGIN:VEVENT\r\nUID:${m._id}@jbtokies\r\nDTSTAMP:${z(new Date())}\r\nDTSTART:${z(new Date(m.time))}\r\nSUMMARY:${m.teamA} vs ${m.teamB}\r\nEND:VEVENT`);
  save("jadwal.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//JB Tokies//ID", ...ev, "END:VCALENDAR"].join("\r\n"), "text/calendar");
});

/* ---------- Analisis ---------- */
const info = (n, fn) => add("Analisis", n, () => show(n, fn()));
const playing = t => M().filter(m => m.teamA === t || m.teamB === t);
const lost = t => done().some(m => m.winner && m.winner !== t && (m.teamA === t || m.teamB === t));
const sum = (t, mine) => done().reduce((s, m) => s + (m.teamA === t ? +(mine ? m.scoreA : m.scoreB) || 0 : m.teamB === t ? +(mine ? m.scoreB : m.scoreA) || 0 : 0), 0);
info("Klasemen", () => conf().map(t => ({ n: t.team, w: done().filter(m => m.winner === t.team).length, s: sum(t.team, 1) - sum(t.team, 0) })).sort((a, b) => b.w - a.w || b.s - a.s).map((x, i) => `${i + 1}. ${x.n}: ${x.w} menang, selisih ${x.s}`));
info("Tim masih bertahan", () => conf().filter(t => playing(t.team).length && !lost(t.team)).map(t => t.team));
info("Tim sudah gugur", () => conf().filter(t => lost(t.team)).map(t => t.team));
info("Tim belum pernah main", () => conf().filter(t => !done().some(m => m.teamA === t.team || m.teamB === t.team)).map(t => t.team));
info("Jadwal bentrok", () => left().filter(m => m.time && left().some(x => x !== m && x.time === m.time)).map(mline));
info("Jadwal lewat belum selesai", () => left().filter(m => m.time && new Date(m.time) < new Date()).map(mline));
info("Skor seri tapi selesai", () => done().filter(m => m.scoreA === m.scoreB && m.teamA !== "BYE" && m.teamB !== "BYE").map(mline));
info("Daftar 24 jam terakhir", () => T().filter(t => t.created && Date.now() - t.created.toMillis() < 864e5).map(t => t.team));
info("Daftar 7 hari terakhir", () => T().filter(t => t.created && Date.now() - t.created.toMillis() < 6048e5).map(t => t.team));
info("Kelengkapan data", () => T().map(t => { const v = [t.team, t.tag, t.captain, t.phone, t.email, t.city, t.logo, (t.players || []).length >= 4]; return `${t.team}: ${Math.round(v.filter(Boolean).length / v.length * 100)}%`; }));
info("ID game bukan angka", () => P().filter(x => x.p.id && !/^\d+$/.test(x.p.id)).map(x => `${x.t.team}: ${x.p.name} (${x.p.id})`));
info("Ukuran data", () => COLS.map(c => `${c}: ${(D[c] || []).length} dokumen, ${Math.round(json({ [c]: D[c] || [] }).length / 1024)} KB`));
add("Analisis", "Muat ulang data", async () => { const bad = await load(); if (!bad.length) show("Data terbaru dimuat", []); });

doc_("Daftar hadir pemain", () => table(["Tim", "Pemain", "Tanda tangan"], P().filter(x => x.t.status === "Confirmed").map(x => [x.t.team, x.p.name, ""])));
msg("Progres turnamen", () => [`${done().length} dari ${M().length} match selesai`]);
sheet("Jumlah pemain per tim", ["Tim", "Jumlah"], () => T().map(t => [t.team, (t.players || []).length]));
info("Match per hari", () => Object.entries(M().reduce((o, m) => { const k = m.time ? String(m.time).slice(0, 10) : "tanpa jadwal"; o[k] = (o[k] || 0) + 1; return o; }, {})).map(([k, v]) => `${k}: ${v}`));
info("Kapten di luar daftar pemain", () => T().filter(t => !(t.players || []).some(p => String(p.name).toLowerCase() === String(t.captain).toLowerCase())).map(t => `${t.team}: ${t.captain}`));
info("Ringkasan turnamen", () => [`Tim: ${T().length}`, `Confirmed: ${conf().length}`, `Pemain: ${P().length}`, `Match selesai: ${done().length}/${M().length}`]);

function mount() {
  box = document.createElement("section"); box.className = "wrap"; box.id = "xt";
  const groups = [...new Set(F.map(f => f.g))];
  box.innerHTML = `<style>#xt{margin:30px auto}#xt input[type=search],#xt textarea{width:100%;padding:10px}#xt .g{display:flex;flex-wrap:wrap;gap:8px;padding:10px 0}#xt summary{padding:12px 0;font-weight:700;cursor:pointer}</style>
  <h2>Backup dan alat tambahan (${F.length} fitur)</h2><input type="search" placeholder="Cari fitur" aria-label="Cari fitur">
  ${groups.map(g => `<details><summary>${g}</summary><div class="g">${F.map((f, i) => f.g === g ? `<button type="button" class="btn ghost sm" data-x="${i}">${E(f.n)}</button>` : "").join("")}</div></details>`).join("")}
  <textarea rows="10" readonly aria-label="Hasil" placeholder="Hasil tampil di sini"></textarea><input type="file" id="xt-file" accept=".json" hidden>`;
  document.body.appendChild(box); out = box.querySelector("textarea");
  box.addEventListener("click", async e => { const b = e.target.closest("[data-x]"); if (b) try { await F[b.dataset.x].fn(); } catch (x) { show("Gagal", [x.message]); } });
  box.querySelector("[type=search]").oninput = e => { const q = e.target.value.toLowerCase(); box.querySelectorAll("[data-x]").forEach(b => b.hidden = !b.textContent.toLowerCase().includes(q)); box.querySelectorAll("details").forEach(d => d.open = !!q && !!d.querySelector("[data-x]:not([hidden])")); };
  box.querySelector("#xt-file").onchange = async e => {
    try { const j = parse(await e.target.files[0].text()); if (j.app !== "warzone-rivals" || !j.data) throw new Error("Bukan file backup turnamen."); FILE = j; show("File terbaca, tanggal " + j.at, Object.entries(j.data).map(([c, l]) => `${c}: ${l.length}`)); }
    catch (x) { FILE = null; show("Gagal membaca file", [x.message]); }
    e.target.value = "";
  };
}
// Muncul hanya untuk akun admin
const wait = setInterval(async () => {
  if (!window.Auth || box) return;
  const m = await window.Auth.call({ action: "me" }); if (!m.ok || !m.isAdmin || box) return;
  clearInterval(wait); db = getFirestore(getApp()); mount(); await load();
}, 1700);
