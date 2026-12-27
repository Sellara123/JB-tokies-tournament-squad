# WARZONE RIVALS Squad Tournament by JB Tokies #1

Situs turnamen 4v4 squad fight (Blood Strike): pendaftaran online, verifikasi panitia, bracket live, jadwal, dashboard tim, dan panel admin.
Firebase (Auth Google + Firestore, paket Spark gratis) menyimpan data utama. Apps Script menangani email, upload gambar ke Drive, dan salinan ke Google Sheets.

## Struktur folder

```
index.html  teams.html  bracket.html  jadwal.html  dashboard.html  admin.html  rulebook.html  404.html
css/style.css
js/config.js      semua teks, tanggal, hadiah, FAQ (edit di sini saja)
js/common.js      navbar, footer, toast, helper, hitung mundur
js/icons.js       sprite ikon SVG (tanpa emoji)
js/particles.js   animasi partikel latar
js/auth.js        Firebase Auth + Firestore + semua aksi (modul ES)
js/app.js  teams.js  bracket.js  jadwal.js  dash.js  admin.js
manifest.json  sw.js  robots.txt  sitemap.xml   (PWA dan SEO)
FITUR.md          daftar lengkap fitur
img/              logo.svg, favicon.svg, hero.svg, og.svg, pattern.svg
apps-script/Code.gs  appsscript.json
firestore.rules   firebase.json
```

## 1. Firebase
1. console.firebase.google.com, buka project, **Build > Authentication > Sign-in method**, aktifkan **Google**.
2. **Authentication > Settings > Authorized domains**: tambahkan domain situs Anda (misal `namasitus.netlify.app`). `localhost` sudah ada.
3. **Build > Firestore Database**, buat database. Tab **Rules**, tempel isi `firestore.rules`, klik **Publish**.
4. Buat koleksi `admins`. Dokumen dengan **ID = email admin huruf kecil** (misal `oranghitam73@gmail.com`), field `ok` bernilai `true`.
5. Koleksi `announcements`, `settings`, `admin_notes`, dan `audit` dibuat otomatis saat dipakai. Cukup pastikan rules terbaru sudah di-Publish.
6. Konfigurasi web app sudah terisi di `js/config.js`.

## 2. Apps Script dan Google Sheets
1. Buat Google Sheet kosong. Buka **Extensions > Apps Script** (script harus dibuat dari dalam Sheet itu).
2. Tempel seluruh isi `apps-script/Code.gs`. Periksa `ADMIN_EMAILS` dan `WEBSITE_URL` di bagian atas.
3. **Project Settings** (ikon roda gigi), centang **Show "appsscript.json" manifest file**, buka file itu di editor, ganti isinya dengan `apps-script/appsscript.json`. Ini memberi izin Firestore untuk auto-sync dan edit dua arah.
4. Pilih fungsi `menuRebuild` di dropdown atas, klik **Run**, lalu setujui semua izin. Sheet otomatis dibangun menjadi 12 sheet berformat.
5. **Deploy > New deployment > Web app**: Execute as **Me**, Who has access **Anyone**. Salin URL ke `API_URL` di `js/config.js` jika berubah. Setiap mengubah `Code.gs`, buat **New version** pada deployment.
6. Tes: buka URL Web App di browser, harus muncul `{"ok":true,...,"version":"3.0"}`.
7. Muat ulang Sheet. Menu **JB Tokies** muncul. Pilih **Sinkron > Aktifkan auto-sync dan edit dua arah**, lalu **Sinkron penuh dari Firestore**.
8. Akun pemilik script harus Owner atau Editor di project Firebase (akun yang membuat project sudah otomatis).

### Cara kerja real-time
Setiap pendaftaran, perubahan roster, status, skor, dan bracket di situs langsung dikirim ke Apps Script dan masuk Sheets. Trigger 10 menit menjadi jaring pengaman. Mengubah **Status** atau **Catatan untuk Tim** di sheet Teams juga mengubah Firestore dan situs. Kolom 21 sampai 24 di Teams (Dihubungi, Pembayaran, Prioritas, Catatan Internal), kolom ID Terverifikasi dan Catatan di Players, serta kolom Link Siaran dan Catatan Wasit di Matches milik panitia dan tidak pernah ditimpa.

## 3. Pasang situs
Upload seluruh folder ke Firebase Hosting (`firebase deploy`), Netlify, atau GitHub Pages. Jangan buka lewat `file://`: modul ES dan login Google butuh `http://localhost` atau `https`.
Tes lokal: `python3 -m http.server 8080` lalu buka `http://localhost:8080`.

## 4. Mengubah informasi
Semua tanggal, hadiah, jadwal, FAQ, link Discord/WhatsApp/siaran, dan sponsor ada di `js/config.js`. Isi `REG_CLOSE_ISO` dan `START_ISO` agar hitung mundur dan penutupan form berjalan otomatis. Teks rulebook ada di `rulebook.html`.

## Alur kerja panitia
1. Tim mendaftar, panitia menerima email, buka `admin.html`, periksa **Detail**, lalu **Confirm** atau **Reject** dengan catatan.
2. Setelah pendaftaran ditutup: tab **Pertandingan > Buat bracket**. Bracket diacak, BYE otomatis lolos.
3. Isi jadwal tiap match, set **Live**, isi skor, set **Selesai**. Pemenang naik otomatis.
4. Tab **Alat**: cadangkan ke Google Sheets atau unduh CSV.

## Pemecahan masalah
| Gejala | Penyebab dan solusi |
|---|---|
| Tombol "Masuk dengan Google" tidak muncul | Muat ulang. Jika masih tidak ada, buka Console browser (F12) untuk melihat error. Pastikan situs dibuka lewat http(s), bukan file. |
| `auth/unauthorized-domain` | Tambahkan domain di Authentication > Settings > Authorized domains. |
| "Akses ditolak oleh Firestore" | `firestore.rules` terbaru belum di-Publish. |
| Panel admin: "bukan admin" | Dokumen `admins/<email huruf kecil>` belum dibuat. |
| Upload gambar gagal | Deploy Apps Script belum "Anyone", `API_URL` salah, atau versi deployment belum diperbarui. Tes URL di browser (langkah 2.5). |
| Email tidak terkirim | Izinkan akses Mail saat otorisasi pertama Apps Script. Cek folder spam. Kuota MailApp akun gratis 100 email per hari. |
| Foto/logo tidak tampil | Pastikan file Drive berbagi "Anyone with the link". Upload ulang jika perlu. |

## Catatan keamanan
- `apiKey` Firebase memang publik. Keamanan data ada di `firestore.rules`.
- Nomor WhatsApp dan email hanya bisa dibaca pemilik tim, manager, dan admin. Data publik hanya nama tim, tag, negara, logo, serta nama dan foto pemain.
- Google Sheets adalah salinan. Mengedit Sheets tidak mengubah data di Firestore.
- Pembatasan kuota 32 tim ditegakkan saat admin menekan Confirm.
