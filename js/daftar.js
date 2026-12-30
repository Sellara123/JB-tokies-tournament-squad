// Halaman utama: isi konten dari config, hitung mundur, form pendaftaran, tim live, bracket live.
const C = window.JB, { $, $$, esc, ic, bg, flag, toast, countdown, reveal } = window.UI;
const say = (m, k = "") => { const st = $("#st"); st.textContent = m; st.className = "status " + k; };

const regClosed = () => { const o = window.UI.state.set.regOpen; return o === false || (o !== true && !!C.REG_CLOSE_ISO && Date.now() > new Date(C.REG_CLOSE_ISO).getTime()); };
$("#nation").innerHTML = Object.keys(C.NATIONS).map(n => `<option>${esc(n)}</option>`).join("");
if (regClosed()) $("#closed").hidden = false;
// ---------- Form ----------
const f = $("#f"), roster = $("#roster");
for (let i = 1; i <= 6; i++) roster.insertAdjacentHTML("beforeend", `<div class="pl"><label class="up" title="Foto pemain">${ic("camera")}Foto<input type="file" name="p${i}Photo" accept="image/png,image/jpeg,image/webp"></label>
 <label class="f">${i > 4 ? "Cadangan " + (i - 4) + " (opsional)" : "Pemain " + i + (i === 1 ? " (kapten)" : "")}<input name="p${i}Name" maxlength="30" ${i < 5 ? "required" : ""} autocomplete="off"></label>
 <label class="f">ID game<input name="p${i}Id" inputmode="numeric" pattern="[0-9]{4,20}" ${i < 5 ? "required" : ""} autocomplete="off"></label></div>`);
f.inert = true;

Auth.init(U => {
  const closed = regClosed(); f.inert = !U || closed; $("#lg").hidden = !!U; $("#me").hidden = !U; if (closed) $("#lg").hidden = true;
  if (U) { $("#who").textContent = U.name; $("#pic").src = U.pic || ""; $("#pic").hidden = !U.pic; f.elements.email.value = U.email; f.elements.email.readOnly = true; if (!f.elements.captain.value) f.elements.captain.value = U.name; }
  else Auth.btn($("#gbtn"));
});
$("#out").onclick = () => Auth.out();

f.addEventListener("change", e => {
  const i = e.target; if (i.type !== "file") return;
  const box = i.closest(".up"), file = i.files[0];
  if (!file) { box.style.backgroundImage = ""; return box.classList.remove("has"); }
  if (file.size > 10e6) { i.value = ""; return say("Gambar maksimal 10 MB.", "err"); }
  box.style.backgroundImage = `url(${URL.createObjectURL(file)})`; box.classList.add("has");
});

f.addEventListener("submit", async e => {
  e.preventDefault();
  if (regClosed()) return say("Pendaftaran sudah ditutup.", "err");
  if (!Auth.tok()) return say("Masuk dengan Google dulu.", "err");
  if (!f.checkValidity()) { f.reportValidity(); return say("Lengkapi kolom yang wajib diisi dan periksa format isiannya.", "err"); }
  const ids = [1, 2, 3, 4, 5, 6].map(i => f.elements[`p${i}Id`].value.trim()).filter(Boolean);
  if (new Set(ids).size !== ids.length) return say("ID game tidak boleh sama.", "err");
  for (let i = 5; i <= 6; i++) if (!!f.elements[`p${i}Name`].value.trim() !== !!f.elements[`p${i}Id`].value.trim()) return say(`Cadangan ${i - 4}: isi nama dan ID, atau kosongkan keduanya.`, "err");
  const data = { action: "register" }, files = [];
  for (const [k, v] of new FormData(f)) v instanceof File ? v.size && files.push([k, v]) : data[k] = v;
  const go = $("#go"); go.disabled = true; say("Mengirim data…");
  try {
    const r = await Auth.call(data); if (!r.ok) throw new Error(r.error || "Gagal mengirim.");
    for (let n = 0; n < files.length; n++) {
      say(`Mengunggah gambar ${n + 1}/${files.length}…`);
      let u; for (let t = 0; t < 2 && !(u && u.ok); t++) u = await Auth.call({ action: "upload", token: r.token, key: files[n][0], data: await Auth.shrink(files[n][1]) });
      if (!(u && u.ok)) throw new Error(`Unggah ${files[n][0]} gagal (${(u && u.error) || "tidak diketahui"}). Data tim sudah masuk. Ganti gambar lewat Dashboard atau hubungi panitia dengan kode ${r.id}.`);
    }
    f.reset(); $$(".up", f).forEach(u => { u.classList.remove("has"); u.style.backgroundImage = ""; });
    say(`Pendaftaran diterima (kode ${r.id}). Status: menunggu verifikasi panitia. Cek email Anda dan buka Dashboard untuk memantau.`, "ok"); toast("Pendaftaran berhasil dikirim.", "ok"); try { localStorage.removeItem("jb_draft"); } catch {} setTimeout(() => location.href = "dashboard.html?baru=1", 1200);
  } catch (er) { say(er.message || "Jaringan bermasalah, coba lagi.", "err"); }
  go.disabled = false;
});

const st = window.UI.state, ls = window.UI.ls;
const dial = { Indonesia: "+62", Malaysia: "+60", Singapura: "+65", Filipina: "+63", Thailand: "+66", Vietnam: "+84", Bangladesh: "+880", "Sri Lanka": "+94", India: "+91", Brunei: "+673" };
// Form: huruf kapital pada tag, kode negara otomatis, nomor WhatsApp rapi
f.elements.tag.addEventListener("input", e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
const ph = f.elements.phone, nat = f.elements.nation;
const prefix = () => { const d = dial[nat.value]; if (d && (!ph.value || Object.values(dial).includes(ph.value.trim()))) ph.value = d + " "; };
nat.addEventListener("change", prefix); prefix();
ph.addEventListener("blur", () => { const d = dial[nat.value]; let v = ph.value.trim().replace(/[^\d+ ]/g, ""); if (d && /^0\d/.test(v)) v = d + " " + v.slice(1); ph.value = v; });

// Form: draf tersimpan otomatis di perangkat ini (tanpa gambar)
const KEY = "jb_draft", skip = ["email", "website"];
const saveDraft = () => { const o = {}; [...f.elements].forEach(el => { if (el.name && el.type !== "file" && !skip.includes(el.name) && el.value) o[el.name] = el.value; }); if (Object.keys(o).length) { ls.set(KEY, o); $("#draftNote").textContent = "Draf tersimpan otomatis di perangkat ini."; } };
const d0 = ls.get(KEY, null); if (d0) { Object.entries(d0).forEach(([k, v]) => { const el = f.elements[k]; if (el && !el.value) el.value = v; }); $("#draftNote").textContent = "Draf sebelumnya dipulihkan dari perangkat ini."; }
let dt; f.addEventListener("input", () => { clearTimeout(dt); dt = setTimeout(saveDraft, 500); });
f.addEventListener("submit", () => setTimeout(() => { if ($("#st").classList.contains("ok")) { localStorage.removeItem(KEY); $("#draftNote").textContent = ""; } }, 3000));

// Form: kelengkapan roster dan ID ganda secara langsung
const rosterHint = () => {
  const ids = [1, 2, 3, 4, 5, 6].map(i => f.elements[`p${i}Id`].value.trim()), core = [1, 2, 3, 4].filter(i => f.elements[`p${i}Name`].value.trim() && ids[i - 1]).length;
  const dup = ids.filter((x, i) => x && ids.indexOf(x) !== i), h = $("#hRoster");
  h.className = "hint " + (dup.length ? "err" : core === 4 ? "ok" : ""); h.textContent = dup.length ? `ID ganda: ${[...new Set(dup)].join(", ")}` : `Pemain inti lengkap ${core}/4. Cadangan opsional.`;
  [1, 2, 3, 4, 5, 6].forEach(i => f.elements[`p${i}Id`].style.borderColor = dup.includes(ids[i - 1]) ? "var(--red)" : "");
};
roster.addEventListener("input", rosterHint); rosterHint();

// Form: cek nama tim dan ID game yang sudah dipakai
let ct; const chk = () => {
  clearTimeout(ct); ct = setTimeout(async () => {
    if (!Auth.tok() || f.inert) return; const team = f.elements.team.value.trim(), ids = [1, 2, 3, 4, 5, 6].map(i => f.elements[`p${i}Id`].value.trim()).filter(Boolean), h = $("#hTeam");
    if (team.length < 2 && !ids.length) return; const r = await Auth.call({ action: "check", team, ids });
    if (!r.ok) return; h.className = "hint " + (r.teamTaken ? "err" : team.length >= 2 ? "ok" : ""); h.textContent = team.length < 2 ? "" : r.teamTaken ? "Nama tim sudah dipakai." : "Nama tim tersedia.";
    if (r.taken.length) { $("#hRoster").className = "hint err"; $("#hRoster").textContent = "ID sudah terdaftar di tim lain: " + r.taken.join(", "); }
  }, 700);
};
f.elements.team.addEventListener("input", chk); roster.addEventListener("change", chk);

const sync = () => { const c = regClosed(), u = Auth.user(); f.inert = !u || c; $("#closed").hidden = !c; $("#lg").hidden = !!u || c; const n = st.teams.length; $("#slotTxt").textContent = `${n} dari ${C.SLOTS} tim`; $("#slotBar").style.width = Math.min(100, n / C.SLOTS * 100) + "%"; };
document.addEventListener("jb-data", sync); sync(); reveal();
