// Pemandu karakter ala game: sorot fitur, latar blur, gelembung ketik. Sekali per sesi browser.
(() => {
  const dash = /dashboard/.test(location.pathname), key = "jb_guide_" + (dash ? "dash" : "home");
  // [karakter, teks, elemen yang disorot]
  const S = dash ? [
    ["emma", "Hai! Aku Emma. Selamat datang di markas squadmu.", null],
    ["emma", "Di sini kamu mengurus roster: Nick, ID, dan foto. Bisa diubah selama pendaftaran masih dibuka.", "#ro"],
    ["hank", "Aku Hank. Performance Timeline menampilkan skor tiap laga.", "#perf .panel:nth-of-type(1)"],
    ["hank", "Win Rate Analytics menghitung persentase kemenangan timmu.", "#perf .panel:nth-of-type(2)"],
    ["hank", "Player Contribution menunjukkan kill tiap pemain.", "#perf .panel:nth-of-type(3)"],
    ["fal", "Aku Fal. Tournament Progress mencatat perjalanan squad dari awal sampai akhir.", "#perf .panel:nth-of-type(4)"],
    ["fal", "Head-to-Head Record berisi riwayat pertemuan dengan squad lain. Selamat bertanding!", "#perf .panel:nth-of-type(5)"]
  ] : [
    ["emma", "Halo! Selamat datang di Warzone Rivals by JB TOKIES.", null],
    ["hank", "Turnamen squad 4 vs 4. Mulai dari sini untuk bergabung.", ".hero .cta"],
    ["fal", "Pakai menu ini untuk membuka jadwal, bracket, dan komunitas.", ".nav"],
    ["emma", "Pantau pengumuman panitia di bagian ini. Sampai ketemu di arena!", "#pengumuman"]
  ];
  let active = false;
  const open = () => {
    if (active || document.getElementById("mt")) return; active = true;
    let i = 0, raf, timer, full = "", target = null;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = document.createElement("div"); box.id = "gd";
    box.innerHTML = `<i></i><i></i><i></i><i></i><u></u><img alt=""><div class="gd-say" role="dialog" aria-live="polite"><b></b><p></p><button type="button" class="gd-skip">Lewati</button><small></small></div>`;
    document.body.append(box);
    const blur = box.querySelectorAll("i"), ring = box.querySelector("u"), img = box.querySelector("img"), say = box.querySelector(".gd-say"), p = say.querySelector("p");
    const set = (el, x, y, w, h) => Object.assign(el.style, { left: x + "px", top: y + "px", width: Math.max(0, w) + "px", height: Math.max(0, h) + "px" });
    const place = () => {
      const W = innerWidth, H = innerHeight, r = target?.getBoundingClientRect();
      const top = say.getBoundingClientRect().top;
      let x = 0, y = 0, w = 0, h = 0;
      if (r && r.width) { x = Math.max(4, r.left - 6); y = Math.max(4, r.top - 6); w = Math.min(W - x - 4, r.width + 12); h = Math.max(0, Math.min(r.height + 12, top - y - 12)); }
      set(blur[0], 0, 0, W, y); set(blur[1], 0, y + h, W, H - y - h); set(blur[2], 0, y, x, h); set(blur[3], x + w, y, W - x - w, h);
      set(ring, x, y, w, h); ring.hidden = !h;
      // karakter hanya tampil bila ruang di atas gelembung cukup, jadi tidak pernah menutupi apa pun
      const space = top - (h ? y + h : 60) - 8;
      img.hidden = space < 200; img.style.height = Math.min(space, 420) + "px"; img.style.bottom = H - top + "px";
    };
    const close = () => { clearInterval(timer); box.remove(); document.body.style.paddingBottom = ""; cancelAnimationFrame(raf); removeEventListener("keydown", keys); active = false; try { sessionStorage.setItem(key, "1"); } catch { } };
    const draw = () => {
      const [who, text, sel] = S[i];
      target = sel ? document.querySelector(sel) : null;
      if (target) scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + scrollY - 70), behavior: "instant" });
      box.classList.toggle("right", who === "hank");
      img.src = `img/${who}.webp`; img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
      say.querySelector("b").textContent = who[0].toUpperCase() + who.slice(1);
      clearInterval(timer); full = text; let n = still ? text.length : 0; say.querySelector("small").textContent = i < S.length - 1 ? "Selanjutnya ▸" : "Selesai ✓";
      p.style.minHeight = ""; p.textContent = text; p.style.minHeight = p.offsetHeight + "px"; p.textContent = text.slice(0, n);
      place();
      timer = setInterval(() => { p.textContent = full.slice(0, ++n); if (n >= full.length) clearInterval(timer); }, 25);
    };
    const next = () => { if (p.textContent.length < full.length) { clearInterval(timer); p.textContent = full; } else if (++i < S.length) draw(); else close(); };
    const keys = e => { if (e.key === "Escape") close(); else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } };
    box.onclick = e => e.target.closest(".gd-skip") ? close() : next();
    addEventListener("keydown", keys);
    document.body.style.paddingBottom = "70vh";
    draw();
    const follow = () => {
      if (document.getElementById("mt")) return close();
      const popup = [...document.body.children].some(e => e !== box && getComputedStyle(e).zIndex === "2147483647" && e.getClientRects().length);
      box.style.visibility = popup ? "hidden" : "";
      place(); raf = requestAnimationFrame(follow);
    };
    follow();
  };
  // dashboard: tunggu roster dan analitik selesai dimuat
  const ready = () => !dash || (document.querySelector("#ro") && document.querySelector("#perf .panel"));
  let seen; try { seen = sessionStorage.getItem(key); } catch { }
  if (!seen) { let tries = 0; const wait = setInterval(() => { if (ready()) { clearInterval(wait); open(); } else if (++tries > 40) clearInterval(wait); }, 250); }
  if (dash) { const b = document.createElement("button"); b.type = "button"; b.className = "btn ghost sm"; b.textContent = "Lihat tutorial"; b.onclick = open; document.querySelector(".dh")?.append(b); }
})();
