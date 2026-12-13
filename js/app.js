// Halaman utama: isi konten dari config, hitung mundur, form pendaftaran, tim live, bracket live.
const C = window.JB, { $, $$, esc, ic, bg, flag, toast, countdown, reveal } = window.UI;
const say = (m, k = "") => { const st = $("#st"); st.textContent = m; st.className = "status " + k; };

// ---------- Konten dari config ----------
$$("[data-c]").forEach(e => e.textContent = C[e.dataset.c]);
$("#tag").textContent = C.TAGLINE;
$("#fmt").textContent = `${C.FORMAT}. Bracket diacak sistem dari seluruh tim Confirmed dan diperbarui langsung selama turnamen berlangsung. Zona waktu jadwal: ${C.TIMEZONE}. Biaya pendaftaran: ${C.FEE}.`;
$("#rounds").innerHTML = (C.ROUNDS || []).map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join("");
$("#prizes").innerHTML = C.PRIZES.map(([a, b], i) => `<li><span class="ico">${ic(i === 0 ? "crown" : i === 3 ? "star" : "medal")}</span><span>${esc(a)}</span><span class="amt">${esc(b)}</span></li>`).join("");
const now = Date.now(), dates = (C.TIMELINE || []);
$("#tl").innerHTML = dates.map(([a, b, c], i) => `<li class="${i === 0 ? "done" : ""}"><b>${esc(a)}</b><strong>${esc(b)}</strong>${c ? `<p>${esc(c)}</p>` : ""}</li>`).join("");
$("#faqs").innerHTML = C.FAQ.map(([q, a]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(a.replace("{FEE}", C.FEE))}</p></details>`).join("");
$("#tick").innerHTML = Array.from({ length: 2 }, () => ["4v4 Squad Fight", C.GAME, "Total hadiah " + C.PRIZE, "Kuota " + C.SLOTS + " tim", "Single elimination", "Terbuka untuk semua negara", "Bracket live"].map(t => `<span>${ic("crosshair")}${esc(t)}</span>`).join("")).join("");
$("#nation").innerHTML = Object.keys(C.NATIONS).map(n => `<option>${esc(n)}</option>`).join("");
[["em", C.EMAIL && "mailto:" + C.EMAIL], ["dc", C.DISCORD_URL], ["wa", C.WA_URL]].forEach(([i, u]) => { if (u) { const a = $("#" + i); a.href = u; a.hidden = false; a.target = "_blank"; a.rel = "noopener"; } });
if (C.RULEBOOK_URL) $("#rb") && ($("#rb").href = C.RULEBOOK_URL);
const comm = [[C.DISCORD_URL, "discord", "Gabung Discord"], [C.WA_URL, "whatsapp", "Grup WhatsApp"], [C.STREAM_URL, "live", "Tonton siaran langsung"], [C.INSTAGRAM_URL, "instagram", "Instagram"], [C.YOUTUBE_URL, "youtube", "YouTube"], [C.TIKTOK_URL, "tiktok", "TikTok"]].filter(x => x[0]);
$("#comm").innerHTML = comm.length ? comm.map(([u, i, t]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${ic(i)} ${t}</a>`).join("") : '<div class="empty">' + ic("info") + '<span>Tautan komunitas akan diumumkan panitia. Isi DISCORD_URL dan WA_URL di js/config.js.</span></div>';
if ((C.SPONSORS || []).length) { const s = $("#spons"); s.hidden = false; s.insertAdjacentHTML("beforeend", C.SPONSORS.map(([n, u]) => `<img src="${esc(u)}" alt="${esc(n)}" loading="lazy">`).join("")); }

// ---------- Hitung mundur dan status pendaftaran ----------
const regClosed = () => C.REG_CLOSE_ISO && Date.now() > new Date(C.REG_CLOSE_ISO).getTime();
if (regClosed()) {
  $("#cdl").textContent = Date.now() < new Date(C.START_ISO).getTime() ? "Pertandingan dimulai dalam" : "Turnamen sedang berlangsung";
  if (Date.now() < new Date(C.START_ISO).getTime()) countdown($("#cd"), C.START_ISO); else $("#cd").hidden = true;
  $("#closed").hidden = false;
} else countdown($("#cd"), C.REG_CLOSE_ISO, () => location.reload());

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
    say(`Pendaftaran diterima (kode ${r.id}). Status: menunggu verifikasi panitia. Cek email Anda dan buka Dashboard untuk memantau.`, "ok"); toast("Pendaftaran berhasil dikirim.", "ok");
  } catch (er) { say(er.message || "Jaringan bermasalah, coba lagi.", "err"); }
  go.disabled = false;
});

// ---------- Tim terverifikasi (live) ----------
$("#teams").innerHTML = window.UI.skeleton(3);
Auth.watch("public", teams => {
  const n = teams.length; $("#count").textContent = `${n} / ${C.SLOTS}`; $("#slotTxt").textContent = `${n} dari ${C.SLOTS} tim`; $("#slotBar").style.width = Math.min(100, n / C.SLOTS * 100) + "%";
  $("#teams").innerHTML = n ? teams.map(t => `<details class="t"><summary><div class="lg" ${bg(t.logo)}></div><div><b>${esc(t.team)}</b><span>${flag(t.nation)}${esc(t.tag)} · ${esc(t.nation)}</span></div></summary>
   <div class="ro">${(t.players || []).map(p => `<div><i ${bg(p.photo)}></i>${esc(p.name)}<small>${p.sub ? "Cadangan" : "Inti"}</small></div>`).join("")}</div></details>`).join("") : `<div class="empty">${ic("users")}<span>Belum ada tim terverifikasi. Jadilah yang pertama.</span></div>`;
  reveal();
}, e => { $("#teams").innerHTML = `<div class="empty">${ic("alert")}<span>Daftar tim tidak bisa dimuat: ${esc(e.message)}</span></div>`; $("#count").textContent = "–"; });

window.liveBracket($("#bk"));
reveal();
