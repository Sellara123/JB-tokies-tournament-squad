# Warzone Rivals Live — JB TOKIES (Squad Tournament 4v4)

Panel kontrol + overlay OBS bergaya **GTA + komik + superhero** (desain orisinal, tanpa logo atau karakter berhak cipta).

* **Panel** (`index.html`): ganti scene, countdown, skor, efek (Mission Passed, Wasted, …), opening 60 detik, klasemen, MVP.
* **Overlay OBS** (`overlay.html?v=live`): tampilan live yang mengikuti panel secara real-time.
* **Semua teks bisa diedit** (bagian *Semua teks* di panel), plus nama event, tim, pemain, hadiah, tema warna, logo, latar, logo tim, dan foto pemain.
* **Data**: Firebase Realtime Database (real-time, backup otomatis) atau mode lokal tanpa Firebase.
* **Poster, thumbnail, banner, bracket, prize pool** otomatis mengikuti data event.
* **Suara & musik** dibuat sendiri di browser (tanpa file audio berhak cipta).

## 0. Coba dulu di komputer (mode lokal)
```bash
python3 -m http.server 8000      # di folder ini
# buka http://localhost:8000/index.html  (panel)
# buka http://localhost:8000/overlay.html?v=live  (overlay)
```
Mode lokal memakai penyimpanan browser; panel dan overlay harus dibuka di browser yang sama (OBS dock + Browser Source di OBS yang sama juga bisa).

## 1. Siapkan Firebase (real-time, backup di server)
1. https://console.firebase.google.com → **Add project**.
2. **Build → Realtime Database → Create database** (lokasi Singapore, mode *locked*).
3. **Build → Authentication → Get started → Email/Password → Enable**, lalu tab **Users → Add user** (email + password admin Anda).
4. **Project settings → Your apps → Web (`</>`)** → salin `firebaseConfig` ke `js/config.js`.
5. Buka `database.rules.json`, ganti `GANTI_DENGAN_EMAIL_ADMIN_ANDA` dengan email admin tadi, lalu tempel isinya di **Realtime Database → Rules → Publish** (atau lewat CLI: `npm i -g firebase-tools && firebase login && firebase use --add && firebase deploy --only database`).
6. Setelah deploy GitHub Pages (langkah 2): **Authentication → Settings → Authorized domains → Add** `USERNAME.github.io`.

Keamanan: overlay boleh dibaca siapa pun yang tahu URL-nya, tetapi hanya email admin yang bisa menulis. `apiKey` web Firebase memang bukan rahasia; yang melindungi data adalah rules di atas.

## 2. Deploy ke GitHub Pages
```bash
git init -b main
git add .
git commit -m "Warzone Rivals Live"
git remote add origin https://github.com/USERNAME/warzone-rivals-live.git
git push -u origin main
```
(atau dengan GitHub CLI: `gh repo create warzone-rivals-live --public --source=. --push`)

Lalu di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Workflow `.github/workflows/pages.yml` akan men-deploy tiap `git push`. Alamat: `https://USERNAME.github.io/warzone-rivals-live/`.
(Repo privat butuh paket GitHub berbayar untuk Pages.)

## 3. Pasang di OBS
* **Browser Source**: URL `https://USERNAME.github.io/warzone-rivals-live/overlay.html?v=live`, ukuran 1920×1080, centang *Control audio via OBS*.
* Satu scene OBS per layar: `?v=s-start`, `s-brb`, `s-vs`, `s-match`, `s-map`, `s-result`, `s-table`, `s-mvp`, `s-open`, `s-end`.
* Desain gambar: `?v=d-poster`, `d-story`, `d-banner`, `d-thumb`, `d-bracket`, `d-prize` (klik kanan sumber → *Screenshot (Source)*).
* **Panel sebagai dock**: OBS → *Docks → Custom Browser Docks* → isi URL `index.html`, lalu login.
* Aset terpisah (PNG transparan, video, audio) ada di paket zip terpisah; impor sebagai *Image*, *Media Source*, atau *Stinger Transition*.

## Struktur
```
index.html  overlay.html
css/style.css
js/config.js   (isi Firebase di sini)
js/core.js     (state, penyimpanan, renderer, audio, efek)
js/panel.js    (panel kontrol)
database.rules.json  firebase.json  .github/workflows/pages.yml
```
