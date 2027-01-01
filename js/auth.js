import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, writeBatch, onSnapshot, arrayUnion, arrayRemove, serverTimestamp, deleteField } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const J = window.JB, UI = window.UI;
let au = null, db = null;
if (J && J.FIREBASE && J.FIREBASE.apiKey) { const app = initializeApp(J.FIREBASE); au = getAuth(app); db = getFirestore(app); }

const U = () => { const u = au && au.currentUser; return u && { email: (u.email || "").toLowerCase(), name: u.displayName || u.email, pic: u.photoURL, uid: u.uid }; };
const err = m => ({ ok: false, error: m });
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const toast = (m, k) => UI && UI.toast(m, k);

const AUTH_MSG = {
  "auth/unauthorized-domain": "Domain situs ini belum ditambahkan di Database › Authentication › Settings › Authorized domains.",
  "auth/operation-not-allowed": "Login Google belum diaktifkan di Database › Authentication › Sign-in method.",
  "auth/network-request-failed": "Koneksi internet bermasalah. Coba lagi.",
  "auth/too-many-requests": "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi."
};
const fsMsg = e => e && e.code === "permission-denied" ? "Akses ditolak oleh Storage. Pastikan isi storage rules terbaru sudah di-Publish di Database." : e && e.code === "unavailable" ? "Server Storage tidak terjangkau. Periksa koneksi internet." : (e && e.message) || "Terjadi kesalahan.";

// ---------- Panggilan ke Apps Script (email, upload gambar, salinan Sheets) ----------
const apps = async b => {
  if (!J.API_URL) return err("API_URL Google belum diisi di config.");
  try {
    const res = await fetch(J.API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...b, idToken: await au.currentUser.getIdToken() }) });
    return await res.json();
  } catch { return err("Server Google tidak terjangkau. Periksa API_URL dan pastikan deploy diatur 'Anyone'."); }
};

// ---------- Pemetaan data ----------
const flat = (d, id) => {
  const o = { id: codeOf(id), _row: id, team: d.team, tag: d.tag, nation: d.nation, city: d.city, captain: d.captain, phone: d.phone, email: d.email, discord: d.discord || "", status: d.status, note: d.note || "", owner: d.ownerEmail, managers: (d.managers || []).join(","), logo: d.logo || "", created: d.created && d.created.toDate ? d.created.toDate().toISOString() : "" };
  for (let i = 1; i <= 6; i++) { const p = (d.players || [])[i - 1] || {}; o["p" + i + "Name"] = p.name || ""; o["p" + i + "Id"] = p.id || ""; o["p" + i + "Photo"] = p.photo || ""; }
  return o;
};
const pubOf = d => ({ team: d.team, tag: d.tag, nation: d.nation, logo: d.logo || "", players: (d.players || []).map((p, i) => ({ name: p.name, photo: p.photo || "", sub: i > 3 })).filter(p => p.name) });

const MAX_TEAM = 5;
const codeOf = id => id.slice(0, 6).toUpperCase() + (id.includes("_") ? "-" + id.split("_")[1] : "");
const teamsOf = async u => {
  const [o, m] = await Promise.all([getDocs(query(collection(db, "teams"), where("owner", "==", u.uid))), getDocs(query(collection(db, "teams"), where("managers", "array-contains", u.email)))]);
  return [...new Map([...o.docs, ...m.docs].map(d => [d.id, d.data()]))];
};
const mine = async u => { const l = await teamsOf(u); let p; try { p = localStorage.getItem("jb_team"); } catch { } return l.find(t => t[0] === p) || l[0] || null; };

const rosterOf = (b, old) => {
  const ids = [], players = [];
  for (let i = 1; i <= 6; i++) {
    const n = String(b["p" + i + "Name"] || "").trim(), g = String(b["p" + i + "Id"] || "").trim();
    if (i < 5 && (!n || !g)) throw new Error("Pemain inti (1 sampai 4) wajib lengkap: nama dan ID game.");
    if (!!n !== !!g) throw new Error("Cadangan " + (i - 4) + ": isi nama dan ID, atau kosongkan keduanya.");
    if (g && !/^[0-9]{4,20}$/.test(g)) throw new Error("ID game hanya boleh angka (4 sampai 20 digit).");
    if (g) { if (ids.includes(g)) throw new Error("ID game tidak boleh sama dalam satu tim."); ids.push(g); }
    players.push({ name: n.slice(0, 30), id: g, photo: (old[i - 1] || {}).photo || "" });
  }
  return { ids, players };
};

const nextRef = m => doc(db, "matches", `r${m.round + 1}m${Math.ceil(m.match / 2)}`);
const slotOf = m => (m.match % 2 ? "teamA" : "teamB");

// ---------- Jejak audit (khusus admin) ----------
const audit = (action, target, detail) => { const u = U(); if (!u) return; setDoc(doc(collection(db, "audit")), { t: serverTimestamp(), by: u.email, action, target: String(target || ""), detail: String(detail || "") }).catch(() => { }); };

// ---------- Aksi ----------
const A = {
  async adminAdd(b) {
    const u = U(); if (!u || !(await getDoc(doc(db, "admins", u.email))).exists()) return err("Khusus admin.");
    const team = String(b.team || "").trim().slice(0, 30), tag = String(b.tag || "").trim().toUpperCase(), mail = String(b.email || "").trim().toLowerCase();
    if (!slug(team) || !/^[A-Z0-9]{2,5}$/.test(tag) || !/^\S+@\S+\.\S+$/.test(mail)) return err("Isi nama tim, tag 2-5 karakter, dan email manager yang benar.");
    const { ids, players } = rosterOf(b, []), ref = doc(collection(db, "teams")), bt = writeBatch(db);
    bt.set(ref, { team, tag, nation: "Indonesia", city: String(b.city || "").trim(), captain: String(b.captain || "").trim(), phone: String(b.phone || "").trim(), email: mail, discord: "", status: "Pending", note: "", owner: u.uid + "-admin", ownerEmail: mail, managers: [mail], logo: "", players, created: serverTimestamp() });
    bt.set(doc(db, "claims", "t_" + slug(team)), { o: ref.id });
    ids.forEach(g => bt.set(doc(db, "claims", "g_" + g), { o: ref.id }));
    try { await bt.commit(); } catch (e) { return err(e.code === "permission-denied" ? "Nama tim atau ID game sudah dipakai, atau aturan Firestore belum dipublish." : fsMsg(e)); }
    audit("tambah_tim", team, mail); apps({ action: "mirror", id: ref.id }); return { ok: true };
  },

  async register(b) {
    const u = U(); if (!u) return err("Masuk dengan Google dulu Brooo.");
    if (b.website) return { ok: true, id: "OK", token: u.uid };           // honeypot bot
    const o = window.UI.state.set.regOpen; if (o === false || (o !== true && J.REG_CLOSE_ISO && Date.now() > new Date(J.REG_CLOSE_ISO).getTime())) return err("Pendaftaran sudah ditutup.");
    const own = (await teamsOf(u)).filter(t => t[1].owner === u.uid);
    if (own.length >= MAX_TEAM) return err("Satu akun maksimal " + MAX_TEAM + " tim.");
    if (own.length && !own.some(t => t[0] === u.uid && t[1].status === "Confirmed")) return err("Untuk menambah tim, tim pertama harus berstatus Confirmed dulu.");
    const tid = [1, 2, 3, 4, 5].map(n => n === 1 ? u.uid : u.uid + "_" + n).find(x => !own.some(t => t[0] === x));
    const team = String(b.team || "").trim(), tag = String(b.tag || "").trim().toUpperCase();
    if (team.length < 2) return err("Nama tim minimal 2 karakter.");
    if (!slug(team)) return err("Nama tim harus mengandung huruf latin atau angka.");
    if (!/^[A-Z0-9]{2,5}$/.test(tag)) return err("Tag tim 2 sampai 5 huruf atau angka.");
    const { ids, players } = rosterOf(b, []), bt = writeBatch(db);
    bt.set(doc(db, "teams", tid), { team: team.slice(0, 30), tag, nation: b.nation, city: String(b.city || "").trim().slice(0, 40), captain: String(b.captain || "").trim().slice(0, 40), phone: String(b.phone || "").trim(), email: u.email, discord: String(b.discord || "").trim().slice(0, 40), status: "Pending", note: "", owner: u.uid, ownerEmail: u.email, managers: [], logo: "", players, created: serverTimestamp() });
    bt.set(doc(db, "claims", "t_" + slug(team)), { o: tid });
    ids.forEach(g => bt.set(doc(db, "claims", "g_" + g), { o: tid }));
    try { await bt.commit(); } catch (e) { return err(e.code === "permission-denied" ? "Nama tim atau salah satu ID game sudah terdaftar oleh tim lain, atau aturan Firestore belum dipublish." : fsMsg(e)); }
    apps({ action: "mail", type: "registered", id: tid }); apps({ action: "mirror", id: tid });
    return { ok: true, id: codeOf(tid), token: tid };
  },

  async me() {
    const u = U(), m = await mine(u), a = (await getDoc(doc(db, "admins", u.email))).exists();
    return { ok: true, teams: (await teamsOf(u)).map(t => ({ row: t[0], team: t[1].team, status: t[1].status })), isAdmin: a, isOwner: !!m && m[1].owner === u.uid, team: m ? flat(m[1], m[0]) : null };
  },

  async update(b) {
    const u = U(), m = await mine(u); if (!m) return err("Tim tidak ditemukan.");
    const [id, d] = m; if (closed()) return err("Pendaftaran sudah ditutup, data tidak bisa diubah.");
    const { ids, players } = rosterOf(b, d.players || []), old = (d.players || []).map(p => p.id).filter(Boolean), bt = writeBatch(db);
    bt.update(doc(db, "teams", id), { players });
    ids.filter(g => !old.includes(g)).forEach(g => bt.set(doc(db, "claims", "g_" + g), { o: d.owner }));
    old.filter(g => !ids.includes(g)).forEach(g => bt.delete(doc(db, "claims", "g_" + g)));
    try { await bt.commit(); } catch (e) { return err(e.code === "permission-denied" ? "Salah satu ID game sudah dipakai tim lain." : fsMsg(e)); }
    if (d.status === "Confirmed") await setDoc(doc(db, "public", id), pubOf({ ...d, players }));
    const diff = players.map((p, i) => { const o = (d.players || [])[i] || {}; return (o.name || "") !== p.name || (o.id || "") !== p.id ? `P${i + 1}: ${o.name || "-"} (${o.id || "-"}) > ${p.name || "-"} (${p.id || "-"})` : ""; }).filter(Boolean).join("; ");
    log("ubah roster", d.team + " | " + diff);
    apps({ action: "mirror", id }); return { ok: true };
  },

  async profile(b) {
    const m = await mine(U()); if (!m) return err("Tim tidak ditemukan.");
    const ch = { city: String(b.city || "").trim().slice(0, 40), captain: String(b.captain || "").trim().slice(0, 40), phone: String(b.phone || "").trim(), discord: String(b.discord || "").trim().slice(0, 40) };
    if (!ch.city || !ch.captain || !/^\+?[0-9 \-]{8,18}$/.test(ch.phone)) return err("Kota, nama kapten, dan nomor WhatsApp valid wajib diisi.");
    await updateDoc(doc(db, "teams", m[0]), ch); apps({ action: "mirror", id: m[0] }); return { ok: true };
  },

  async upload(b) {
    let id = b.token; if (!id) { const m = await mine(U()); id = m && m[0]; } if (!id) return err("Tim tidak ditemukan.");
    if (!b.token && closed()) return err("Pendaftaran sudah ditutup, gambar tidak bisa diganti.");
    const r = await apps({ action: "upload", teamId: id, key: b.key, data: b.data }); if (!r.ok) return r;
    r.url += (r.url.includes("?") ? "&" : "?") + "v=" + Date.now();
    const d = (await getDoc(doc(db, "teams", id))).data(), ch = {};
    if (b.key === "logo") ch.logo = r.url; else { const p = d.players; p[+b.key[1] - 1].photo = r.url; ch.players = p; }
    await updateDoc(doc(db, "teams", id), ch);
    if (d.status === "Confirmed") await setDoc(doc(db, "public", id), pubOf({ ...d, ...ch }));
    log("ganti gambar", d.team + " | " + b.key);
    return { ok: true, url: r.url };
  },

  async addMgr(b) {
    const u = U(), m = await mine(u); if (!m || m[1].owner !== u.uid) return err("Hanya kapten yang bisa mengatur manager.");
    const e = String(b.email || "").trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return err("Email tidak valid.");
    if (e === u.email) return err("Kapten otomatis punya akses penuh.");
    if ((m[1].managers || []).includes(e)) return err("Email ini sudah menjadi manager.");
    if ((m[1].managers || []).length >= 3) return err("Maksimal 3 manager.");
    await updateDoc(doc(db, "teams", m[0]), { managers: arrayUnion(e) }); apps({ action: "mail", type: "manager", id: m[0], to: e }); apps({ action: "mirror", id: m[0] }); return { ok: true };
  },
  async delMgr(b) {
    const u = U(), m = await mine(u); if (!m || m[1].owner !== u.uid) return err("Hanya kapten yang bisa mengatur manager.");
    await updateDoc(doc(db, "teams", m[0]), { managers: arrayRemove(String(b.email).toLowerCase()) }); apps({ action: "mirror", id: m[0] }); return { ok: true };
  },

  // ----- Admin -----
  async admin() {
    const t = await getDocs(collection(db, "teams")), m = await getDocs(collection(db, "matches"));
    return { ok: true, teams: t.docs.map(d => flat(d.data(), d.id)).sort((a, b) => (b.created || "").localeCompare(a.created || "")), matches: m.docs.map(d => ({ _row: d.id, ...d.data() })).sort((a, b) => a.round - b.round || a.match - b.match) };
  },
  async setStatus(b) {
    const ref = doc(db, "teams", b.row), snap = await getDoc(ref); if (!snap.exists()) return err("Tim tidak ditemukan.");
    if (b.status === "Confirmed" && snap.data().status !== "Confirmed") {
      const n = (await getDocs(query(collection(db, "teams"), where("status", "==", "Confirmed")))).size;
      if (n >= (J.SLOTS || 32)) return err(`Kuota ${J.SLOTS} tim sudah penuh.`);
    }
    await updateDoc(ref, { status: b.status, note: b.note || "" }); const d = (await getDoc(ref)).data(); audit("status", d.team, b.status + (b.note ? " · " + b.note : ""));
    if (b.status === "Confirmed") await setDoc(doc(db, "public", b.row), pubOf(d)); else await deleteDoc(doc(db, "public", b.row));
    apps({ action: "mail", type: "status", id: b.row, status: b.status, note: b.note || "" }); apps({ action: "mirror", id: b.row }); return { ok: true };
  },
  async deleteTeam(b) {
    const ref = doc(db, "teams", b.row), snap = await getDoc(ref); if (!snap.exists()) return err("Tim tidak ditemukan.");
    const d = snap.data(), bt = writeBatch(db);
    bt.delete(ref); bt.delete(doc(db, "public", b.row)); bt.delete(doc(db, "claims", "t_" + slug(d.team)));
    (d.players || []).filter(p => p.id).forEach(p => bt.delete(doc(db, "claims", "g_" + p.id)));
    await bt.commit(); audit("hapus_tim", d.team, "kode " + b.row.slice(0, 6).toUpperCase()); apps({ action: "teamDelete", teamId: b.row, team: d.team }); return { ok: true };
  },
  async setMatch(b) {
    const ref = doc(db, "matches", b.row), snap = await getDoc(ref); if (!snap.exists()) return err("Match tidak ditemukan.");
    const m = snap.data(), a = Math.max(0, +b.scoreA || 0), s = Math.max(0, +b.scoreB || 0), st = b.status;
    if (m.teamA === "BYE" || m.teamB === "BYE") return err("Match BYE diselesaikan otomatis.");
    if ((st === "Selesai" || st === "Live") && (!m.teamA || !m.teamB)) return err("Kedua tim belum terisi.");
    if (st === "Selesai" && a === s) return err("Skor seri tidak bisa ditandai Selesai.");
    const w = st === "Selesai" ? (a > s ? m.teamA : m.teamB) : "", bt = writeBatch(db);
    if (!m.final) {
      const nr = nextRef(m), ns = await getDoc(nr);
      if (ns.exists()) { const nd = ns.data(), slot = slotOf(m);
        if (nd.status !== "Menunggu" && nd[slot] !== w) return err("Match berikutnya sudah berjalan. Pemenang tidak bisa diubah.");
        if (w || nd[slot] === m.winner) bt.update(nr, { [slot]: w }); }
    }
    bt.update(ref, { scoreA: a, scoreB: s, status: st, time: b.time || "", winner: w }); await bt.commit();
    audit("match", `${m.teamA} vs ${m.teamB}`, `${a}-${s} ${st}`); apps({ action: "matchSync", ids: [b.row, ...(m.final ? [] : [nextRef(m).id])] }); return { ok: true };
  },
  async bracket() {
    const t = (await getDocs(query(collection(db, "teams"), where("status", "==", "Confirmed")))).docs.map(d => d.data().team);
    if (t.length < 2) return err("Minimal 2 tim berstatus Confirmed.");
    for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
    let n = 2; while (n < t.length) n *= 2;
    const half = n / 2, rounds = Math.log2(n), M = {};
    for (let r = 1, c = half; c >= 1; r++, c /= 2) for (let m = 1; m <= c; m++)
      M[`r${r}m${m}`] = { round: r, match: m, rounds, final: r === rounds, bo: r === rounds ? 5 : 3, teamA: r === 1 ? t[m - 1] : "", teamB: r === 1 ? (t[half + m - 1] || "BYE") : "", scoreA: 0, scoreB: 0, status: "Menunggu", time: "", winner: "" };
    // BYE hanya melawan satu tim (tidak pernah BYE vs BYE) dan langsung lolos
    Object.values(M).filter(m => m.round === 1 && m.teamB === "BYE").forEach(m => { m.status = "Selesai"; m.winner = m.teamA; const x = M[`r2m${Math.ceil(m.match / 2)}`]; if (x) x[m.match % 2 ? "teamA" : "teamB"] = m.teamA; });
    const bt = writeBatch(db); (await getDocs(collection(db, "matches"))).docs.forEach(d => bt.delete(d.ref));
    Object.entries(M).forEach(([k, v]) => bt.set(doc(db, "matches", k), v)); await bt.commit();
    audit("bracket", `${t.length} tim`, `${n} slot`); apps({ action: "matchesSync" }); return { ok: true, teams: t.length, slots: n };
  },

  // ----- Fitur lanjutan -----
  async check(b) {                                    // cek ketersediaan nama tim dan ID game secara langsung
    const out = { ok: true, teamTaken: false, taken: [] }, t = slug(b.team || "");
    if (t) out.teamTaken = (await getDoc(doc(db, "claims", "t_" + t))).exists();
    for (const g of (b.ids || []).filter(x => /^[0-9]{4,20}$/.test(x))) if ((await getDoc(doc(db, "claims", "g_" + g))).exists()) out.taken.push(g);
    return out;
  },
  async adminEditTeam(b) {
    const ref = doc(db, "teams", b.row), snap = await getDoc(ref); if (!snap.exists()) return err("Tim tidak ditemukan.");
    const d = snap.data(), { ids, players } = rosterOf(b, d.players || []), old = (d.players || []).map(p => p.id).filter(Boolean), bt = writeBatch(db);
    const ch = { players, city: String(b.city ?? d.city).trim().slice(0, 40), captain: String(b.captain ?? d.captain).trim().slice(0, 40), phone: String(b.phone ?? d.phone).trim(), discord: String(b.discord ?? d.discord).trim().slice(0, 40) };
    bt.update(ref, ch);
    ids.filter(g => !old.includes(g)).forEach(g => bt.set(doc(db, "claims", "g_" + g), { o: d.owner }));
    old.filter(g => !ids.includes(g)).forEach(g => bt.delete(doc(db, "claims", "g_" + g)));
    if (d.status === "Confirmed") bt.set(doc(db, "public", b.row), pubOf({ ...d, ...ch }));
    try { await bt.commit(); } catch (e) { return err(fsMsg(e)); }
    audit("edit_tim", d.team, "roster/kontak diubah admin"); apps({ action: "mirror", id: b.row }); return { ok: true };
  },
  async bulkStatus(b) {
    let okN = 0; const bad = [];
    for (const row of b.rows || []) { const r = await A.setStatus({ row, status: b.status, note: b.note || "" }); r.ok ? okN++ : bad.push(r.error); }
    return bad.length ? err(`${okN} berhasil, ${bad.length} gagal: ${bad[0]}`) : { ok: true, n: okN };
  },
  async walkover(b) {                                  // kemenangan WO: skor mayoritas Bo untuk pemenang
    const snap = await getDoc(doc(db, "matches", b.row)); if (!snap.exists()) return err("Match tidak ditemukan.");
    const m = snap.data(), need = Math.ceil((m.bo || 3) / 2), A_ = b.side === "A";
    const r = await A.setMatch({ row: b.row, scoreA: A_ ? need : 0, scoreB: A_ ? 0 : need, status: "Selesai", time: m.time || "" });
    if (r.ok) audit("walkover", `${m.teamA} vs ${m.teamB}`, "pemenang " + (A_ ? m.teamA : m.teamB)); return r;
  },
  async resetMatch(b) { const r = await A.setMatch({ row: b.row, scoreA: 0, scoreB: 0, status: "Menunggu", time: b.time || "" }); if (r.ok) audit("reset_match", b.row, ""); return r; },
  async swapTeams(b) {                                 // tukar dua tim di babak 1 sebelum pertandingan dimulai
    const [r1, s1] = String(b.a).split("|"), [r2, s2] = String(b.b).split("|");
    if (r1 === r2 && s1 === s2) return err("Pilih dua slot yang berbeda.");
    const x = await getDoc(doc(db, "matches", r1)), y = await getDoc(doc(db, "matches", r2)); if (!x.exists() || !y.exists()) return err("Match tidak ditemukan.");
    const X = x.data(), Y = y.data();
    if (X.round !== 1 || Y.round !== 1) return err("Hanya babak 1 yang bisa ditukar.");
    if (X.status !== "Menunggu" || Y.status !== "Menunggu") return err("Hanya match yang belum dimulai.");
    const kx = s1 === "A" ? "teamA" : "teamB", ky = s2 === "A" ? "teamA" : "teamB";
    if (X[kx] === "BYE" || Y[ky] === "BYE") return err("Slot BYE tidak bisa ditukar.");
    const bt = writeBatch(db); if (r1 === r2) bt.update(doc(db, "matches", r1), { [kx]: X[ky], [ky]: X[kx] }); else { bt.update(doc(db, "matches", r1), { [kx]: Y[ky] }); bt.update(doc(db, "matches", r2), { [ky]: X[kx] }); }
    await bt.commit(); audit("tukar_tim", `${X[kx]} <-> ${Y[ky]}`, ""); apps({ action: "matchSync", ids: [r1, r2] }); return { ok: true };
  },
  async announce(b) {
    const title = String(b.title || "").trim(), body = String(b.body || "").trim(); if (!title) return err("Judul wajib diisi.");
    const ref = b.id ? doc(db, "announcements", b.id) : doc(collection(db, "announcements"));
    await setDoc(ref, { title: title.slice(0, 90), body: body.slice(0, 1200), level: b.level || "info", pinned: !!b.pinned, created: b.created || serverTimestamp() });
    audit("pengumuman", title, b.pinned ? "disematkan" : ""); apps({ action: "log", what: "Pengumuman", target: title, detail: b.level || "info" }); return { ok: true };
  },
  async delAnnounce(b) { await deleteDoc(doc(db, "announcements", b.id)); audit("hapus_pengumuman", b.id, ""); return { ok: true }; },
  async saveSettings(b) {
    const d = {};
    if (b.regOpen !== undefined) d.regOpen = b.regOpen === "open" ? true : b.regOpen === "closed" ? false : deleteField();
    if (b.maintenance !== undefined) d.maintenance = !!b.maintenance;
    if (b.slots !== undefined) d.slots = Math.min(128, Math.max(2, +b.slots || 32));
    ["streamUrl", "liveNote", "mvp", "maintenanceUntil", "maintenanceMsg"].forEach(x => { if (b[x] !== undefined) d[x] = String(b[x]).trim().slice(0, 300); });
    if (d.streamUrl && !/^https?:\/\//i.test(d.streamUrl)) return err("Link siaran harus diawali http:// atau https://");
    await setDoc(doc(db, "settings", "main"), { ...d, updated: serverTimestamp() }, { merge: true });
    audit("pengaturan", "settings/main", Object.keys(d).join(",")); apps({ action: "log", what: "Pengaturan situs", target: "settings/main", detail: Object.keys(d).join(", ") }); return { ok: true };
  },
  async saveNote(b) {
    await setDoc(doc(db, "admin_notes", b.row), { note: String(b.note || "").slice(0, 1000), checks: b.checks || {}, updated: serverTimestamp() }, { merge: true }); return { ok: true };
  },
  async notes() { const s = await getDocs(collection(db, "admin_notes")); const o = {}; s.docs.forEach(d => o[d.id] = d.data()); return { ok: true, notes: o }; },
  async auditList() { const s = await getDocs(collection(db, "audit")); return { ok: true, rows: s.docs.map(d => { const x = d.data(); return { id: d.id, t: x.t && x.t.toDate ? x.t.toDate().toISOString() : "", by: x.by, action: x.action, target: x.target, detail: x.detail }; }).sort((a, b) => b.t.localeCompare(a.t)).slice(0, 300) }; },
  async broadcast(b) { return apps({ action: "broadcast", group: b.group, subject: b.subject, body: b.body }); },
  async sheetSync() { return apps({ action: "backup" }); },
  backup: () => apps({ action: "backup" })
};

// Sudah punya tim: tombol daftar berubah menjadi dashboard
const toDash = async u => {
  if (!u || /(daftar|dashboard|tambah)\.html/.test(location.pathname)) return;
  try { if (!(await teamsOf(u)).length) return; } catch { return; }
  document.querySelectorAll('a[href="daftar.html"]').forEach(a => { a.href = "dashboard.html"; a.innerHTML = UI.ic("users") + " Dashboard"; });
};

// ---------- API publik untuk halaman ----------
const login = async () => {
  if (!au) return toast("Konfigurasi Firebase belum diisi di js/config.js.", "err");
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  try { await signInWithPopup(au, p); }
  catch (e) {
    if (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") return signInWithRedirect(au, p);
    toast(AUTH_MSG[e.code] || "Login gagal: " + (e.code || e.message), "err");
  }
};
if (au) getRedirectResult(au).catch(e => toast(AUTH_MSG[e.code] || "Login gagal: " + (e.code || e.message), "err"));

const closed = () => { const o = window.UI.state.set.regOpen; return o === false || (o !== true && Date.now() > Date.parse(J.REG_CLOSE_ISO)); };
const log = (action, detail) => { const u = U(); if (!u || !db) return; setDoc(doc(collection(db, "activity")), { t: serverTimestamp(), by: u.email, page: location.pathname.slice(-60), action, detail: String(detail || "").slice(0, 500) }).catch(() => { }); };
let lastClick = "";
document.addEventListener("click", e => {
  const x = e.target.closest("button, a, label.up"); if (!x || /admin/.test(location.pathname)) return;
  const v = (x.textContent.trim() || x.getAttribute("aria-label") || x.title || x.querySelector("input")?.dataset.key || x.id || "tombol").replace(/\s+/g, " ").slice(0, 80);
  if (v === lastClick) return; lastClick = v; setTimeout(() => lastClick = "", 2000); log("klik", v);
}, true);

window.Auth = {
  closed, saveStats: async (id, v) => { try { await setDoc(doc(db, "stats", id), v); toast("Kill tersimpan.", "ok"); } catch (e) { toast(fsMsg(e), "err"); } }, ga: () => apps({ action: "ga" }),
  user: U, tok: () => !!(au && au.currentUser),
  init: cb => { if (!au) { UI.navUser(null); return cb(null); } onAuthStateChanged(au, () => { UI.navUser(U()); cb(U()); toDash(U()); }); },
  btn(el) {
    el.innerHTML = `<button type="button" class="btn">${UI.ic("login")} Masuk dengan Google</button>`;
    el.firstChild.onclick = login;
  },
  out: () => au ? signOut(au).then(() => (location.href = "index.html")) : null,
  watch: (c, cb, onErr) => db ? onSnapshot(collection(db, c), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => { console.error(e); onErr ? onErr(e) : toast(fsMsg(e), "err"); }) : (onErr && onErr(new Error("Firebase belum dikonfigurasi")), () => { }),
  watchDoc: (path, cb, onErr) => db ? onSnapshot(doc(db, ...path.split("/")), s => cb(s.exists() ? s.data() : null), e => onErr && onErr(e)) : () => { },
  shrink: file => new Promise((ok, no) => {
    const i = new Image(), url = URL.createObjectURL(file);
    i.onload = () => { const k = Math.min(1, 800 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
      const x = c.getContext("2d"); x.fillStyle = "#15110f"; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", .85).split(",")[1]); };
    i.onerror = () => { URL.revokeObjectURL(url); no(new Error("Gambar tidak bisa dibaca. Gunakan PNG, JPG, atau WebP.")); }; i.src = url;
  }),
  async call(b) {
    if (!U()) return err("Masuk dengan Google dulu.");
    if (!A[b.action]) return err("Aksi tidak dikenal.");
    try { const r = await A[b.action](b); if (!["me", "admin", "notes"].includes(b.action)) log(b.action, r && r.ok ? "berhasil" : "gagal: " + (r && r.error)); return r; } catch (e) { console.error(e); return err(fsMsg(e)); }
  }
};

document.dispatchEvent(new Event("jb-ready"));
import("./fitur.js");
