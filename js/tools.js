/* Pusat alat admin: backup, edit penuh, WhatsApp, pemeriksaan data. */
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, getDocs, setDoc, writeBatch, Timestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const J = window.JB, COLS = ["teams", "public", "claims", "matches", "announcements", "settings", "admin_notes"];
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const phone = p => String(p || "").replace(/\D/g, "").replace(/^0/, "62");
let db, T = [], M = [], box, out;
const F = [], add = (g, n, fn) => F.push({ g, n, fn });
const read = async c => (await getDocs(collection(db, c))).docs.map(d => ({ _id: d.id, ...d.data() }));
const show = (title, lines) => { out.value = title + " (" + lines.length + ")\n" + (lines.join("\n") || "Tidak ada."); out.scrollIntoView({ block: "nearest" }); };
const copy = async (title, lines) => { show(title, lines); try { await navigator.clipboard.writeText(lines.join("\n")); out.value += "\n\nTersalin."; } catch { out.select(); } };
const file = (name, text, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); };
const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
const csv = (name, head, rows) => { file(name + ".csv", "\ufeff" + [head, ...rows].map(r => r.map(cell).join(",")).join("\r\n"), "text/csv"); show("Diunduh " + name, rows.map(r => r.join(" | "))); };
const sel = () => T.find(t => t._id === box.querySelector("#tl-team").value);

// ---------- Backup ----------
const pack = (k, v) => v instanceof Timestamp ? { __ts: v.toMillis() } : v;
const unpack = (k, v) => v && v.__ts !== undefined ? Timestamp.fromMillis(v.__ts) : v;
async function backup() {
  const data = {}; for (const c of COLS) data[c] = await read(c);
  const plain = JSON.stringify({ app: "warzone-rivals", at: new Date().toISOString(), data }, function (k, v) { return pack(k, this[k]); });
  file("backup-" + new Date().toISOString().slice(0, 10) + ".json", plain, "application/json"); show("Backup tersimpan", COLS.map(c => c + ": " + data[c].length));
}
async function restore(f) {
  const j = JSON.parse(await f.text(), unpack); if (j.app !== "warzone-rivals") throw new Error("Ini bukan file backup turnamen.");
  if (!confirm("Pulihkan backup " + j.at + "? Data dengan ID sama akan ditimpa.")) return;
  const log = [];
  for (const c of COLS) { let ok = 0, no = 0; for (const { _id, ...d } of j.data[c] || []) try { await setDoc(doc(db, c, _id), d); ok++; } catch { no++; } log.push(c + ": " + ok + " dipulihkan" + (no ? ", " + no + " dilewati" : "")); }
  await load(); show("Hasil pemulihan", log);
}
add("Backup", "Export backup lengkap", backup);
add("Backup", "Import / pulihkan backup", () => box.querySelector("#tl-file").click());

// ---------- Unduh CSV ----------
const teamCsv = (name, f) => add("Unduh", "CSV " + name, () => csv(name.replace(/ /g, "-"), ["Tim", "Tag", "Negara", "Kota", "Kapten", "WhatsApp", "Email", "Status"], T.filter(f).map(t => [t.team, t.tag, t.nation, t.city, t.captain, t.phone, t.email, t.status])));
teamCsv("semua tim", () => true); teamCsv("tim Confirmed", t => t.status === "Confirmed"); teamCsv("tim Pending", t => t.status === "Pending"); teamCsv("tim Rejected", t => t.status === "Rejected");
const players = () => T.flatMap(t => (t.players || []).map((p, i) => [t.team, i + 1, p.name, p.id, i > 3 ? "Cadangan" : "Inti"]));
add("Unduh", "CSV semua pemain", () => csv("pemain", ["Tim", "No", "Nama", "ID game", "Peran"], players()));
const matchCsv = (name, f) => add("Unduh", "CSV " + name, () => csv(name.replace(/ /g, "-"), ["Match", "Tim A", "Skor A", "Skor B", "Tim B", "Status", "Waktu"], M.filter(f).map(m => [m._id, m.teamA, m.scoreA, m.scoreB, m.teamB, m.status, m.time])));
matchCsv("semua match", () => true); matchCsv("hasil pertandingan", m => m.status === "Selesai"); matchCsv("match tersisa", m => m.status !== "Selesai");
add("Unduh", "Kontak kapten (VCF)", () => { file("kapten.vcf", T.filter(t => t.phone).map(t => `BEGIN:VCARD\nVERSION:3.0\nFN:${t.captain} (${t.team})\nTEL:+${phone(t.phone)}\nEND:VCARD`).join("\n"), "text/vcard"); });

// ---------- Salin daftar ----------
[["semua", () => true], ["Confirmed", t => t.status === "Confirmed"], ["Pending", t => t.status === "Pending"], ["Rejected", t => t.status === "Rejected"]].forEach(([n, f]) => {
  add("Salin", "Nomor WA " + n, () => copy("Nomor WA " + n, T.filter(f).map(t => "+" + phone(t.phone))));
  add("Salin", "Email " + n, () => copy("Email " + n, T.filter(f).map(t => t.email)));
  add("Salin", "Nama tim " + n, () => copy("Tim " + n, T.filter(f).map((t, i) => i + 1 + ". " + t.team + " [" + t.tag + "]")));
});
const line = m => m._id.toUpperCase() + " · " + m.teamA + " vs " + m.teamB + (m.time ? " · " + String(m.time).replace("T", " ") : "");
add("Salin", "Jadwal belum main", () => copy("*JADWAL " + J.NAME + "*", M.filter(m => m.status !== "Selesai").map(line)));
add("Salin", "Rekap hasil", () => copy("*HASIL " + J.NAME + "*", M.filter(m => m.status === "Selesai").map(m => m.teamA + " " + m.scoreA + "-" + m.scoreB + " " + m.teamB)));
add("Salin", "Roster tim terpilih", () => { const t = sel(); if (t) copy("*ROSTER " + t.team + "*", (t.players || []).map((p, i) => i + 1 + ". " + p.name + " (" + p.id + ")")); });

// ---------- WhatsApp ke kapten tim terpilih ----------
const next = t => M.find(m => m.status !== "Selesai" && (m.teamA === t.team || m.teamB === t.team));
[["Terima pendaftaran", () => "Pendaftaran tim kalian sudah kami terima dan sedang diperiksa."], ["Status Confirmed", () => "Tim kalian *LOLOS VERIFIKASI*. Selamat bersiap!"], ["Minta perbaikan data", t => "Ada data yang perlu diperbaiki.\nCatatan: " + (t.note || "cek dashboard")],
["Lengkapi logo dan foto", () => "Mohon lengkapi logo tim dan foto pemain di dashboard."], ["Jadwal match", t => next(t) ? "Match kalian:\n" + line(next(t)) : "Jadwal match akan kami kabarkan."], ["Pengingat 1 jam", () => "Match kalian *1 jam lagi*. Pastikan 4 pemain siap."],
["Panggilan check-in", () => "Silakan check-in sekarang dengan membalas *HADIR*."], ["Peringatan terlambat", () => "Tim belum hadir. Mohon segera masuk agar tidak dinyatakan WO."], ["Ucapan menang", () => "Selamat, kalian *MENANG* dan lanjut ke babak berikutnya!"],
["Ucapan gugur", () => "Terima kasih sudah bertanding dengan sportif. Sampai jumpa di season berikutnya."], ["Info juara", () => "Selamat menjadi *JUARA*! Panitia akan menghubungi soal hadiah."], ["Minta ID game", () => "Mohon kirim ulang ID game semua pemain untuk dicocokkan."]
].forEach(([n, body]) => add("WhatsApp", n, () => { const t = sel(); if (!t) return show("Pilih tim dulu", []); const msg = `*${J.NAME}*\n_JB Tokies_\n\nHalo *${t.captain}*,\nTim: *${t.team}* [${t.tag}]\n\n${body(t)}\n\nDashboard: ${location.origin}/dashboard.html\n\nSalam,\n*Panitia*`; show("Pesan", [msg]); window.open("https://wa.me/" + phone(t.phone) + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); }));

// ---------- Pemeriksaan ----------
const dup = list => [...new Set(list.filter((v, i) => v && list.indexOf(v) !== i))];
const check = (n, fn) => add("Periksa", n, () => show(n, fn())), who = f => () => T.filter(f).map(t => t.team);
check("ID game ganda", () => dup(players().map(p => p[3]))); check("Nama pemain ganda", () => dup(players().map(p => p[2]))); check("WhatsApp ganda", () => dup(T.map(t => phone(t.phone)))); check("Email ganda", () => dup(T.map(t => t.email))); check("Tag ganda", () => dup(T.map(t => t.tag)));
check("Tanpa logo", who(t => !t.logo)); check("Foto pemain belum lengkap", who(t => (t.players || []).some(p => !p.photo))); check("Pemain kurang dari 4", who(t => (t.players || []).length < 4)); check("Tanpa cadangan", who(t => (t.players || []).length < 5));
check("Nomor WA tidak valid", who(t => !/^62\d{8,13}$/.test(phone(t.phone)))); check("Email tidak valid", who(t => !/^\S+@\S+\.\S+$/.test(t.email || ""))); check("Tanpa kapten", who(t => !t.captain)); check("Tanpa kota", who(t => !t.city)); check("Tanpa Discord", who(t => !t.discord));
check("Pending lebih dari 24 jam", who(t => t.status === "Pending" && t.created && Date.now() - t.created.toMillis() > 864e5));
check("Match tanpa waktu", () => M.filter(m => !m.time && m.status !== "Selesai").map(line)); check("Match sedang Live", () => M.filter(m => m.status === "Live").map(line)); check("Selesai tanpa pemenang", () => M.filter(m => m.status === "Selesai" && !m.winner).map(line));
check("Confirmed belum masuk bracket", who(t => t.status === "Confirmed" && !M.some(m => m.teamA === t.team || m.teamB === t.team)));

// ---------- Statistik ----------
const tally = list => Object.entries(list.reduce((o, k) => (o[k || "-"] = (o[k || "-"] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ": " + v);
const stat = (n, fn) => add("Statistik", n, () => show(n, fn()));
stat("Tim per status", () => tally(T.map(t => t.status))); stat("Tim per negara", () => tally(T.map(t => t.nation))); stat("Tim per kota", () => tally(T.map(t => t.city))); stat("Daftar per hari", () => tally(T.map(t => t.created ? t.created.toDate().toLocaleDateString("id-ID") : "")));
stat("Sisa kuota", () => [String(Math.max(0, J.SLOTS - T.filter(t => t.status === "Confirmed").length)) + " slot dari " + J.SLOTS]); stat("Total pemain", () => [String(players().length)]); stat("Kemenangan per tim", () => tally(M.filter(m => m.winner && m.winner !== "BYE").map(m => m.winner))); stat("Progres pertandingan", () => [M.filter(m => m.status === "Selesai").length + " dari " + M.length + " match selesai"]);

// ---------- Siaran dan halaman ----------
const go = u => window.open(u, "_blank", "noopener");
const live = p => { let u = J.LIVE_URL || localStorage.getItem("jb_live"); if (!u) { u = prompt("Alamat web live streaming (https://…)"); if (!/^https:\/\//.test(u || "")) return; localStorage.setItem("jb_live", u); } go(u.replace(/\/?(index\.html)?$/, "/") + p); };
add("Siaran", "Panel live streaming", () => live("index.html")); add("Siaran", "Overlay live", () => live("overlay.html")); add("Siaran", "Overlay skor", () => live("scorebug.html")); add("Siaran", "Ganti alamat live", () => { localStorage.removeItem("jb_live"); live("index.html"); });
"index:Beranda teams:Daftar_tim bracket:Bracket jadwal:Jadwal hasil:Hasil info:Info panduan:Panduan rulebook:Rulebook poster:Poster tambah:Tambah_tim cek:Cek_sistem".split(" ").forEach(x => { const [u, n] = x.split(":"); add("Halaman", n.replace("_", " "), () => go(u + ".html")); });
add("Undian", "Lempar koin", () => show("Koin", [Math.random() < .5 ? "Tim A memilih sisi" : "Tim B memilih sisi"]));
add("Undian", "Pilih tim acak", () => { const l = T.filter(t => t.status === "Confirmed"); show("Terpilih", l.length ? [l[Math.random() * l.length | 0].team] : []); });
add("Undian", "Acak urutan tim", () => show("Urutan", T.filter(t => t.status === "Confirmed").map(t => [Math.random(), t.team]).sort((a, b) => a[0] - b[0]).map((x, i) => i + 1 + ". " + x[1])));

// ---------- Edit penuh ----------
const FIELDS = ["team", "tag", "nation", "city", "captain", "phone", "email", "discord", "note"];
function form() {
  const t = sel(), f = box.querySelector("#tl-edit"); if (!t) return void (f.innerHTML = "");
  const inp = (n, v, l) => `<label>${l}<input name="${n}" value="${E(v)}"></label>`;
  f.innerHTML = FIELDS.map(k => inp(k, t[k], { team: "Nama tim", tag: "Tag", nation: "Negara", city: "Kota", captain: "Kapten", phone: "WhatsApp", email: "Email manager", discord: "Discord", note: "Catatan untuk tim" }[k])).join("")
    + `<label>Status<select name="status">${["Pending", "Confirmed", "Rejected"].map(s => `<option ${t.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>`
    + [0, 1, 2, 3, 4, 5].map(i => inp("n" + i, (t.players || [])[i]?.name || "", "Pemain " + (i + 1)) + inp("g" + i, (t.players || [])[i]?.id || "", "ID game " + (i + 1))).join("") + '<button class="btn" type="submit">Simpan perubahan</button>';
}
async function save(e) {
  e.preventDefault(); const t = sel(), v = Object.fromEntries(new FormData(e.target)), { _id, ...old } = t, d = { ...old, status: v.status };
  FIELDS.forEach(k => d[k] = v[k].trim()); d.tag = d.tag.toUpperCase(); d.email = d.email.toLowerCase();
  d.players = [0, 1, 2, 3, 4, 5].map(i => ({ name: v["n" + i].trim(), id: v["g" + i].trim(), photo: (old.players || [])[i]?.photo || "" })).filter(p => p.name || p.id);
  const ids = d.players.map(p => p.id).filter(Boolean), was = (old.players || []).map(p => p.id).filter(Boolean);
  if (!slug(d.team) || !d.tag || d.players.length < 4) return show("Belum disimpan", ["Nama tim, tag, dan minimal 4 pemain wajib diisi."]);
  if (T.some(x => x._id !== _id && (slug(x.team) === slug(d.team) || (x.players || []).some(p => ids.includes(p.id)))) || dup(ids).length) return show("Belum disimpan", ["Nama tim atau ID game sudah dipakai."]);
  if (d.email !== old.email) { d.ownerEmail = d.email; d.managers = [...new Set((old.managers || []).filter(x => x !== old.email).concat(d.email))]; }
  const b = writeBatch(db); b.set(doc(db, "teams", _id), d);
  if (slug(d.team) !== slug(old.team)) { b.delete(doc(db, "claims", "t_" + slug(old.team))); b.set(doc(db, "claims", "t_" + slug(d.team)), { o: _id }); }
  ids.filter(x => !was.includes(x)).forEach(x => b.set(doc(db, "claims", "g_" + x), { o: _id })); was.filter(x => !ids.includes(x)).forEach(x => b.delete(doc(db, "claims", "g_" + x)));
  if (d.status === "Confirmed") b.set(doc(db, "public", _id), { team: d.team, tag: d.tag, nation: d.nation || "", logo: d.logo || "", players: d.players.map((p, i) => ({ name: p.name, photo: p.photo, sub: i > 3 })) }); else b.delete(doc(db, "public", _id));
  if (d.team !== old.team) M.forEach(m => { const c = {}; ["teamA", "teamB", "winner"].forEach(k => m[k] === old.team && (c[k] = d.team)); if (Object.keys(c).length) b.update(doc(db, "matches", m._id), c); });
  try { await b.commit(); await load(); box.querySelector("#tl-team").value = _id; form(); show("Tersimpan", [d.team]); } catch (x) { show("Gagal menyimpan", [x.message]); }
}

async function load() {
  [T, M] = await Promise.all([read("teams"), read("matches")]); T.sort((a, b) => String(a.team).localeCompare(b.team));
  const s = box.querySelector("#tl-team"), keep = s.value; s.innerHTML = '<option value="">Pilih tim</option>' + T.map(t => `<option value="${E(t._id)}">${E(t.team)} (${E(t.status)})</option>`).join(""); s.value = keep;
}
function mount() {
  box = document.createElement("section"); box.className = "wrap"; box.id = "tools";
  const groups = [...new Set(F.map(f => f.g))];
  box.innerHTML = `<style>#tools{margin:30px auto}#tools select,#tools input,#tools textarea{width:100%;padding:10px;min-width:0}#tools .g{display:flex;flex-wrap:wrap;gap:8px;padding:10px 0}#tl-edit{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:8px}#tools summary{padding:12px 0;font-weight:700;cursor:pointer}</style>
  <h2>Pusat alat (${F.length} fitur)</h2><p><a class="btn gold" href="#tools" data-live>Buka live streaming</a></p><label>Tim terpilih<select id="tl-team"></select></label><details><summary>Edit lengkap tim terpilih</summary><form id="tl-edit"></form></details>
  ${groups.map(g => `<details><summary>${g}</summary><div class="g">${F.map((f, i) => f.g === g ? `<button type="button" class="btn ghost sm" data-i="${i}">${E(f.n)}</button>` : "").join("")}</div></details>`).join("")}
  <textarea id="tl-out" rows="10" readonly aria-label="Hasil" placeholder="Hasil tampil di sini"></textarea><input type="file" id="tl-file" accept=".json" hidden>`;
  document.body.appendChild(box); out = box.querySelector("#tl-out");
  box.addEventListener("click", async e => { if (e.target.closest("[data-live]")) { e.preventDefault(); return live("index.html"); } const b = e.target.closest("[data-i]"); if (b) try { await F[b.dataset.i].fn(); } catch (x) { show("Gagal", [x.message]); } });
  box.querySelector("#tl-team").onchange = form; box.querySelector("#tl-edit").onsubmit = save;
  box.querySelector("#tl-file").onchange = async e => { try { await restore(e.target.files[0]); } catch (x) { show("Gagal memulihkan", [x.message]); } e.target.value = ""; };
}
// Tampil hanya setelah data admin bisa dibaca
const wait = setInterval(async () => {
  if (!window.Auth || box) return; const m = await window.Auth.call({ action: "me" }); if (!m.ok || !m.isAdmin || box) return;
  clearInterval(wait); db = getFirestore(getApp()); mount(); try { await load(); } catch (x) { show("Gagal memuat data", [x.message]); }
}, 1500);
