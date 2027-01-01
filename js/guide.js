// Sambutan bergambar, sekali per sesi browser
(() => {
  const dash = /dashboard/.test(location.pathname), key = "jb_guide_" + (dash ? "dash" : "home");
  const S = dash ? [
    ["emma", "Selamat datang di Dashboard", "Aku Emma. Di sini kamu mengurus roster, Nick, ID, foto, dan logo selama pendaftaran masih dibuka."],
    ["hank", "Pantau performamu", "Aku Hank. Performance Timeline menampilkan skor tiap laga, Win Rate Analytics menghitung persentase kemenangan, dan Player Contribution menunjukkan kill tiap pemain."],
    ["fal", "Baca perjalanan squad", "Aku Fal. Tournament Progress menunjukkan perjalanan dari awal sampai akhir, dan Head-to-Head Record mencatat pertemuan dengan squad lain."]
  ] : [
    ["emma", "Halo, selamat datang!", "Ini Warzone Rivals by JB TOKIES, turnamen squad 4 vs 4."],
    ["hank", "Siapkan squadmu", "Daftarkan tim, lalu kelola semuanya dari Dashboard."],
    ["fal", "Ikuti pertandingan", "Cek jadwal, bracket, hasil, dan pilih tim favoritmu di Komunitas."]
  ];
  const open = () => {
    if (document.getElementById("gd")) return;
    let i = 0; const box = document.createElement("div"); box.id = "gd"; document.body.append(box);
    const close = () => { box.remove(); try { sessionStorage.setItem(key, "1"); } catch { } };
    const draw = () => {
      const [img, title, text] = S[i];
      box.innerHTML = `<div class="gd-card" role="dialog" aria-label="${title}"><img src="img/${img}.webp" alt=""><div class="gd-text"><h3>${title}</h3><p>${text}</p><button type="button" class="btn ghost sm" data-x>Lewati</button> <button type="button" class="btn sm" data-n>${i < S.length - 1 ? "Lanjut" : "Mulai"}</button> <small>${i + 1}/${S.length}</small></div></div>`;
      box.querySelector("[data-x]").onclick = close;
      box.querySelector("[data-n]").onclick = () => { if (++i < S.length) draw(); else close(); };
    };
    draw();
  };
  let seen; try { seen = sessionStorage.getItem(key); } catch { }
  if (!seen) open();
  if (dash) { const b = document.createElement("button"); b.type = "button"; b.className = "btn ghost sm"; b.textContent = "Lihat tutorial"; b.onclick = open; document.querySelector(".dh")?.append(b); }
})();
