/* Pop up anime GTA + komik
   Pasang di halaman utama, sebelum </body>:
   <script src="popup-gta-comic.js"></script> */
(() => {
  // ====== UBAH BAGIAN INI ======
  const CONFIG = {
    video: "",          // contoh: "video/promo.mp4" (jika diisi, gambar diabaikan)
    gambar: "https://jb-tokies-tournament.netlify.app/img/file_00000000346c9211bb1abf93bf4fff5f.png",         // contoh: "img/poster.jpg"
    judul: "LIHAT DULU DONG!",
    teks: "Langsung Cair cuy",
    balon: "Yo! Cek ini!",
    delay: 1500,         // muncul setelah (milidetik)
    sekaliSaja: false   // true = sekali per sesi browser
  };
  // =============================

  const KEY = "popupGtaDitutup";
  if (CONFIG.sekaliSaja) {
    try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}
  }

  const font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap";
  document.head.appendChild(font);

  const css = `
  *{box-sizing:border-box;margin:0;padding:0}
  .bg{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:28px 16px;
    background:radial-gradient(#ff2e8855 20%,transparent 22%) 0 0/14px 14px,rgba(24,8,48,.85);
    animation:fade .3s both;overscroll-behavior:contain}
  .box{position:relative;width:fit-content;min-width:min(260px,100%);max-width:min(420px,100%);animation:masuk .7s cubic-bezier(.2,1.5,.4,1) both}
  .card{background:#fff8e1;color:#140a24;border:5px solid #140a24;border-radius:6px;
    box-shadow:10px 10px 0 #ff2e88,-6px -6px 0 #22d3ee;max-height:calc(100vh - 70px);
    max-height:calc(100dvh - 70px);overflow:auto}
  .media{position:relative;aspect-ratio:16/10;max-height:45vh;width:100%;overflow:hidden;
    border-bottom:5px solid #140a24;background:linear-gradient(#3b1670,#ff2e88 55%,#ffb000)}
  .media video,.media>img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
  .scene{width:100%;height:100%;display:block}
  .sun{animation:sun 3s ease-in-out infinite alternate}
  .isi{padding:16px 20px 22px;text-align:center}
  h2{font:400 clamp(34px,10vw,56px)/1 Bangers,Impact,sans-serif;letter-spacing:2px;color:#ffd21e;
    -webkit-text-stroke:2px #140a24;text-shadow:4px 4px 0 #ff2e88,7px 7px 0 #140a24;
    animation:goyang 2.4s ease-in-out infinite}
  p{margin-top:14px;font:700 clamp(15px,4.2vw,18px)/1.4 "Comic Neue","Comic Sans MS",cursive}
  .close{position:absolute;top:-18px;right:-10px;z-index:3;width:48px;height:48px;border-radius:50%;
    border:4px solid #140a24;background:#ff3b30;color:#fff;font:28px/1 Bangers,Impact,sans-serif;
    cursor:pointer;box-shadow:3px 3px 0 #140a24;transition:transform .2s}
  .close:hover{transform:rotate(90deg) scale(1.15)}
  .close:focus-visible{outline:4px solid #22d3ee;outline-offset:3px}
  .balon{position:absolute;top:-22px;left:-6px;z-index:2;background:#fff;color:#140a24;
    border:3px solid #140a24;border-radius:50%;padding:10px 18px;font:20px Bangers,Impact,sans-serif;
    animation:pop .5s .6s both,apung 2s 1.1s ease-in-out infinite}
  .balon:after{content:"";position:absolute;bottom:-11px;left:28px;width:16px;height:16px;background:#fff;
    border-right:3px solid #140a24;border-bottom:3px solid #140a24;transform:rotate(45deg) skew(10deg,10deg)}
  .bg.keluar{animation:fade .35s reverse both}
  .keluar .box{animation:pergi .35s ease-in both}
  .media.pas{aspect-ratio:auto;max-height:none}
  .media.pas>img{width:auto;height:auto;max-width:100%;max-height:55vh;max-height:55dvh;margin:0 auto;object-fit:contain}
  h2{font-size:clamp(26px,7vw,38px)}
  @keyframes fade{from{opacity:0}}
  @keyframes masuk{from{transform:scale(.2) rotate(-14deg);opacity:0}}
  @keyframes pergi{to{transform:scale(.3) rotate(12deg) translateY(80px);opacity:0}}
  @keyframes goyang{50%{transform:rotate(-2deg) scale(1.04)}}
  @keyframes pop{from{transform:scale(0)}}
  @keyframes apung{50%{translate:0 -6px}}
  @keyframes sun{to{transform:translateY(10px)}}
  @media (max-height:500px){.media{max-height:35vh}h2{font-size:32px}}
  @media (prefers-reduced-motion:reduce){*{animation-duration:.01s!important;animation-iteration-count:1!important}}
  `;

  // Gambar bawaan (dipakai kalau video & gambar kosong)
  const scene = `<svg class="scene" viewBox="0 0 320 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle class="sun" cx="160" cy="100" r="52" fill="#ffd21e"/>
    <path fill="#140a24" d="M0 200V140h25v-30h30v45h20v-20h35v35h40v-15h30v10h35v-45h28v-20h22v50h20v-25h35v75z"/>
    <path stroke="#140a24" stroke-width="7" fill="none" d="M48 200Q52 120 66 66M276 200Q270 120 254 74"/>
    <path fill="#140a24" d="M66 66q-30-18-52 6 28-8 52-6-12-34-44-30 28 8 44 30 6-34 40-32-28 10-40 32 30-12 48 14-24-16-48-14M254 74q-30-18-52 6 28-8 52-6-12-34-44-30 28 8 44 30 6-34 40-32-28 10-40 32 30-12 48 14-24-16-48-14"/>
  </svg>`;

  function tampil() {
    const o = window.UI?.state?.set?.popup;
    if (o) { if (o.on === false) return; CONFIG.gambar = o.img || CONFIG.gambar; CONFIG.judul = o.judul || CONFIG.judul; CONFIG.teks = o.teks || ""; CONFIG.link = o.link || ""; }
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" }); // CSS tidak bentrok dengan landing page
    root.innerHTML = `<style>${css}</style>
      <div class="bg" role="dialog" aria-modal="true" aria-labelledby="jdl">
        <div class="box">
          <div class="balon"></div>
          <button class="close" type="button" aria-label="Tutup">X</button>
          <div class="card">
            <div class="media">${scene}</div>
            <div class="isi"><h2 id="jdl"></h2><p></p></div>
          </div>
        </div>
      </div>`;

    const $ = s => root.querySelector(s);
    $("h2").textContent = CONFIG.judul;
    $("p").textContent = CONFIG.teks;
    $(".balon").textContent = CONFIG.balon;

    let video = null, ditutup = false;
    if (CONFIG.video) {
      video = document.createElement("video");
      Object.assign(video, { src: CONFIG.video, muted: true, autoplay: true, loop: true,
        playsInline: true, controls: false, disablePictureInPicture: true });
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      // kalau dijeda sistem (pindah tab dll), jalankan lagi
      video.addEventListener("pause", () => { if (!ditutup && !document.hidden) video.play().catch(() => {}); });
      $(".media").replaceChildren(video);
    } else if (CONFIG.gambar) {
      const img = new Image();
      img.src = CONFIG.gambar;
      img.alt = CONFIG.judul;
      $(".media").replaceChildren(img); $(".media").classList.add("pas");
      if (/^https:/.test(CONFIG.link || "")) { img.style.cssText = "pointer-events:auto;cursor:pointer"; img.onclick = () => window.open(CONFIG.link, "_blank", "noopener"); }
    }

    const lanjut = () => { if (video && !document.hidden) video.play().catch(() => {}); };
    const tombol = e => {
      if (e.key === "Escape") tutup();
      if (e.key === "Tab") { e.preventDefault(); $(".close").focus(); }
    };
    const scrollLama = document.body.style.overflow;

    function tutup() {
      if (ditutup) return;
      ditutup = true;
      if (video) video.pause();
      $(".bg").classList.add("keluar");
      document.removeEventListener("keydown", tombol);
      document.removeEventListener("visibilitychange", lanjut);
      setTimeout(() => { host.remove(); document.body.style.overflow = scrollLama; }, 350);
      try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    }

    $(".close").addEventListener("click", tutup);
    document.addEventListener("keydown", tombol);
    document.addEventListener("visibilitychange", lanjut);
    document.body.appendChild(host);
    document.body.style.overflow = "hidden";
    $(".close").focus();
    lanjut();
  }

  const mulai = () => setTimeout(function cek() { if (document.querySelector("#gd, #mt")) return setTimeout(cek, 800); tampil(); }, CONFIG.delay);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai);
  else mulai();
})();
