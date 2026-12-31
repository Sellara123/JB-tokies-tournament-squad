// Dashboard tim: status, checklist kelengkapan, roster, foto, logo, profil kapten, manager.
const C = window.JB, { $, $$, esc, ic, toast, flag } = window.UI, app = $("#app");

Auth.init(U => {
  $("#gate").hidden = !!U;
  if (!U) { app.innerHTML = ""; $("#hd").innerHTML = ""; return Auth.btn($("#gbtn")); }
  load(U);
});

const up = (k, u, t) => `<label class="up ${u ? "has" : ""}" style="${u ? `background-image:url('${esc(u)}')` : ""}" title="Ganti gambar">${u ? "" : ic("camera") + t}<input type="file" data-key="${k}" accept="image/png,image/jpeg,image/webp" ${Auth.closed() ? "disabled" : ""}></label>`;

async function load(U) {
  $("#hd").innerHTML = `<span>${esc(U.name)}</span> <button class="btn ghost sm" id="lo">${ic("logout")} Keluar</button>`;
  $("#lo").onclick = () => Auth.out();
  app.innerHTML = window.UI.skeleton(3);
  const m = await Auth.call({ action: "me" });
  if (!m.ok) return app.innerHTML = `<div class="empty">${ic("alert")}<span>${esc(m.error)}</span></div>`;
  app.innerHTML = (m.isAdmin ? `<p><a class="btn gold" href="admin.html">${ic("shield")} Buka panel admin</a></p>` : "") + (m.teams.length > 1 ? `<p><label>Tim yang dikelola <select id="pick">${m.teams.map(t => `<option value="${esc(t.row)}" ${m.team && t.row === m.team._row ? "selected" : ""}>${esc(t.team)} (${esc(t.status)})</option>`).join("")}</select></label></p>` : "") + (m.team ? `<p><a class="btn ghost sm" href="daftar.html">Tambah tim (maks. 5)</a></p>` : "") + team(m.team, U, m.isOwner);
  const pk = $("#pick"); if (pk) pk.onchange = () => { try { localStorage.setItem("jb_team", pk.value); } catch { } location.reload(); };
  window.UI.reveal();
}

let CUR = null, dirty = false;
addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
app.addEventListener("input", e => { if (e.target.closest("#ro")) dirty = true; });
function card() {                                       // kartu tim PNG tanpa gambar eksternal
  const t = CUR, W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  x.fillStyle = "#15110f"; x.fillRect(0, 0, W, H); x.fillStyle = "#e0342b"; x.beginPath(); x.moveTo(W * .55, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W * .3, H); x.closePath(); x.globalAlpha = .9; x.fill(); x.globalAlpha = 1;
  x.fillStyle = "#c9a24b"; x.font = "700 34px Arial"; x.fillText(C.NAME.toUpperCase() + " · " + C.ORG.toUpperCase(), 70, 100);
  x.fillStyle = "#f1ebe0"; x.font = "800 150px 'Arial Narrow',Arial"; x.fillText(t.tag, 70, 270);
  x.font = "800 70px 'Arial Narrow',Arial"; x.fillText(t.team.toUpperCase().slice(0, 22), 70, 360);
  x.fillStyle = "#a39a8c"; x.font = "400 34px Arial"; x.fillText(`${t.nation} · ${t.city} · Kode ${t.id}`, 70, 415);
  x.fillStyle = "#f1ebe0"; x.font = "700 40px Arial"; x.fillText("ROSTER", 70, 520);
  for (let i = 1; i <= 6; i++) { const n = t["p" + i + "Name"]; if (!n) continue; x.fillStyle = i > 4 ? "#a39a8c" : "#f1ebe0"; x.font = "600 46px Arial"; x.fillText(`${i > 4 ? "CAD" : i}  ${n}`, 70, 520 + i * 90); x.fillStyle = "#c9a24b"; x.font = "400 30px Arial"; x.fillText(t["p" + i + "Id"], 640, 520 + i * 90); }
  x.fillStyle = "#c9a24b"; x.font = "700 40px Arial"; x.fillText(`STATUS: ${t.status.toUpperCase()}`, 70, H - 90);
  const a = document.createElement("a"); a.download = `kartu-${t.tag}.png`; a.href = c.toDataURL("image/png"); a.click(); toast("Kartu tim diunduh.", "ok");
}
function team(t, U, owner) {
  CUR = t; dirty = false; window.jbTeam = t; document.dispatchEvent(new Event("jb-team"));
  if (!t) return `<div class="empty">${ic("users")}<span>Belum ada tim terhubung ke akun ini. <a href="daftar.html" style="color:var(--brass)">Daftarkan tim sekarang</a>. Jika Anda manager, pastikan kapten menambahkan email ${esc(U.email)}.</span></div>`;
  const lock = t.status === "Confirmed", shut = Auth.closed(), bad = t.status === "Rejected";
  const pl = i => ({ n: t["p" + i + "Name"], id: t["p" + i + "Id"], ph: t["p" + i + "Photo"] });
  const core = [1, 2, 3, 4].every(i => pl(i).n && pl(i).id), photos = [1, 2, 3, 4].every(i => pl(i).ph);
  const todo = [[!!t.logo, "Unggah logo tim"], [core, "Lengkapi 4 pemain inti (nama dan ID game)"], [photos, "Unggah foto 4 pemain inti"], [lock, "Verifikasi panitia (Confirmed)"]];
  const pct = Math.round(todo.filter(x => x[0]).length / todo.length * 100);
  let rows = ""; for (let i = 1; i <= 6; i++) rows += `<tr><td>${up("p" + i + "Photo", t["p" + i + "Photo"], "Foto")}</td><td>${i < 5 ? "Pemain " + i : "Cadangan " + (i - 4)}</td><td><input data-k="p${i}Name" value="${esc(t["p" + i + "Name"])}" maxlength="30" ${shut ? "disabled" : ""}></td><td><input data-k="p${i}Id" value="${esc(t["p" + i + "Id"])}" inputmode="numeric" ${shut ? "disabled" : ""}></td></tr>`;
  const mg = t.managers.split(",").filter(Boolean);
  const step = (on, ic_, txt, cls = "") => `<div class="${on ? "on" : ""} ${cls}">${ic(ic_)}${txt}</div>`;
  return `<section style="padding:30px 0;border:0">
  <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">${up("logo", t.logo, "Logo")}<div><h3 style="font-size:2.4rem">${esc(t.team)}</h3><span class="bd ${esc(t.status)}">${esc(t.status)}</span> <button class="btn ghost sm" data-logo type="button" ${shut ? "hidden" : ""}>Pilih logo bawaan</button></div></div>
  <p style="margin-top:14px;color:var(--mute)">Kode <b style="color:var(--bone)">${esc(t.id)}</b> <button class="btn ghost sm" data-copy="${esc(t.id)}">${ic("copy")} Salin</button> <button class="btn ghost sm" data-card type="button">${ic("image")} Unduh kartu tim</button> <button class="btn ghost sm" data-share type="button">${ic("link")} Bagikan profil</button> · Tag ${esc(t.tag)} · ${flag(t.nation)} ${esc(t.nation)} · ${esc(t.city)}</p>
  ${t.note ? `<div class="panel" style="border-color:var(--brass)"><b>${ic("chat")} Catatan panitia:</b> ${esc(t.note)}</div>` : ""}
  <div class="stepper">${step(true, "mail", "Terdaftar")}${step(t.status !== "Pending", bad ? "x-c" : "eye", "Diperiksa panitia", bad ? "bad" : "")}${step(lock, "shield", "Confirmed")}${step(false, "bracket", "Masuk bracket")}</div>
  <div class="two"><div class="panel"><h3>Kelengkapan ${pct}%</h3><div class="bar" style="margin-bottom:14px"><i style="width:${pct}%"></i></div><ul class="todo">${todo.map(([ok, s]) => `<li class="${ok ? "ok" : ""}">${ic(ok ? "check-c" : "x-c")}${s}</li>`).join("")}</ul></div>
   <div class="panel"><h3>Kontak kapten</h3><div style="display:grid;gap:10px"><label class="f">Nama kapten<input id="pc" value="${esc(t.captain)}" maxlength="40"></label><label class="f">WhatsApp<input id="pp" value="${esc(t.phone)}" type="tel"></label><label class="f">Kota / provinsi<input id="pk" value="${esc(t.city)}" maxlength="40"></label><label class="f">Discord<input id="pd" value="${esc(t.discord)}" maxlength="40"></label><div><button class="btn sm" id="sp">${ic("check")} Simpan kontak</button></div></div></div></div>
  <h3 style="font-size:1.8rem;margin:28px 0 10px">Roster</h3>
  <div class="tb"><table id="ro"><tr><th>Foto</th><th>Peran</th><th>Nama</th><th>ID game</th></tr>${rows}</table></div>
  <p style="margin-top:12px">${shut ? `${ic("lock")} Pendaftaran sudah ditutup. Nama, ID, foto, dan logo terkunci.` : `<button class="btn sm" id="sv">${ic("check")} Simpan roster</button>`}</p>
  <h3 style="font-size:1.8rem;margin:28px 0 10px">Manager tim</h3><p style="color:var(--mute)">Kapten: ${esc(t.owner)}. Manager dapat mengelola roster dan gambar, hanya kapten yang dapat menambah atau menghapus manager (maks. 3).</p>
  <ul style="padding-left:0;list-style:none;display:grid;gap:8px">${mg.map(m => `<li>${ic("user")} ${esc(m)} ${owner ? `<button class="btn ghost sm" data-dm="${esc(m)}">${ic("trash")} Hapus</button>` : ""}</li>`).join("") || "<li style='color:var(--mute)'>Belum ada manager tambahan.</li>"}</ul>
  ${owner ? `<p style="display:flex;gap:8px;flex-wrap:wrap"><input id="mg" type="email" placeholder="email.manager@gmail.com" style="max-width:300px"> <button class="btn sm" id="am">${ic("plus")} Tambah manager</button></p>` : ""}</section>`;
}

app.addEventListener("click", async e => {
  if (e.target.closest("[data-logo]")) { const data = await (await import("./fitur.js")).pickLogo(); if (!data) return; const r = await Auth.call({ action: "upload", key: "logo", data }); toast(r.ok ? "Logo diperbarui." : r.error, r.ok ? "ok" : "err"); return load(Auth.user()); }
  if (e.target.closest("[data-card]")) return card();
  if (e.target.closest("[data-share]") && CUR) return window.UI.share(CUR.team + " · " + C.NAME, location.origin + "/teams.html#tim=" + encodeURIComponent(CUR.team));
  const cp = e.target.closest("[data-copy]"); if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); toast("Kode tim disalin.", "ok"); } catch { toast("Gagal menyalin.", "err"); } return; }
  const b = e.target.closest("button"); if (!b) return; let r, ok = "";
  b.disabled = true;
  if (b.id === "sv") { const d = { action: "update" }; $$("#ro input[data-k]").forEach(i => d[i.dataset.k] = i.value); r = await Auth.call(d); ok = "Roster tersimpan."; }
  else if (b.id === "sp") r = await Auth.call({ action: "profile", captain: $("#pc").value, phone: $("#pp").value, city: $("#pk").value, discord: $("#pd").value }), ok = "Kontak tersimpan.";
  else if (b.id === "am") { r = await Auth.call({ action: "addMgr", email: $("#mg").value }); ok = "Manager ditambahkan dan diberi tahu lewat email."; }
  else if (b.dataset.dm) { if (!confirm("Hapus manager ini?")) { b.disabled = false; return; } r = await Auth.call({ action: "delMgr", email: b.dataset.dm }); ok = "Manager dihapus."; }
  else { b.disabled = false; return; }
  if (!r.ok) { b.disabled = false; return toast(r.error || "Gagal.", "err"); }
  toast(ok, "ok"); dirty = false; load(Auth.user());
});

app.addEventListener("change", async e => {
  const i = e.target; if (i.type !== "file" || !i.files[0]) return; const l = i.closest("label"), k = i.dataset.key;
  try {
    const f = i.files[0]; if (f.size > 10e6) throw new Error("Gambar maksimal 10 MB.");
    const edited = await (await import("./fitur.js")).edit(f); if (!edited) return void (i.value = "");
    l.innerHTML = '<span class="sp"></span>';
    const r = await Auth.call({ action: "upload", key: k, data: edited }); if (!r.ok) throw new Error(r.error);
    toast("Gambar diperbarui.", "ok");
  } catch (er) { toast(er.message || "Gagal mengunggah.", "err"); }
  load(Auth.user());
});

// Real-time: status tim berubah langsung tampil
let rtId = "", rtOff;
Auth.init(async u => { if (!u) { rtOff && rtOff(); rtId = ""; return; }
  const m = await Auth.call({ action: "me" }); if (!m.ok || !m.team || rtId === m.team._row) return; rtId = m.team._row; let last;
  rtOff && rtOff(); rtOff = Auth.watchDoc("teams/" + rtId, d => { if (!d) return; const k = d.status + "|" + (d.note || ""); if (last !== undefined && k !== last) { load(u); UI.toast("Status tim: " + d.status); } last = k; }); });

let wasShut;
document.addEventListener("jb-data", () => { const s = window.Auth?.closed(); if (s === wasShut) return; const first = wasShut === undefined; wasShut = s; if (!first && Auth.user()) load(Auth.user()); });
