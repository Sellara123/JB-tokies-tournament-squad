# Daftar fitur (semua sudah terpasang di kode)

## A. Situs, dashboard tim, dan panel admin

**Tampilan dan animasi**
1. Partikel bara api di seluruh halaman, dengan garis penghubung antar partikel
2. Partikel menjauh dari kursor, ada cincin kursor
3. Kilatan tracer peluru horizontal acak
4. Kartu miring mengikuti kursor (tilt)
5. Efek glitch pada judul 4VS4 saat disentuh
6. Crosshair SVG berputar di hero
7. Hitung mundur otomatis (menuju penutupan, lalu menuju mulai)
8. Ticker berjalan
9. Bar progres scroll di atas layar
10. Tombol kembali ke atas
11. Animasi muncul saat di-scroll
12. Menu menyorot bagian yang sedang dilihat
13. Tombol "Animasi: nyala/mati" (tersimpan, hemat baterai)
14. Tautan "Lewati ke konten"
15. Banner otomatis saat offline
16. 66 ikon SVG dan 5 gambar SVG, tanpa emoji

**Aplikasi dan SEO**
17. PWA: bisa dipasang di HP/PC (manifest + ikon PNG)
18. Service worker: halaman tetap terbuka saat offline
19. Data terstruktur JSON-LD (SportsEvent) untuk Google
20. Meta OG, canonical, sitemap.xml, robots.txt

**Informasi lengkap**
21. 8 kartu info turnamen
22. Syarat peserta dan daftar persiapan
23. Tabel babak, format, tanggal
24. Hadiah dengan podium
25. Linimasa penting
26. Rulebook 10 bab dengan daftar isi menempel
27. Pencarian rulebook dengan penyorotan kata
28. FAQ 12 pertanyaan dengan pencarian
29. Statistik live (6 kartu angka)
30. Grafik batang tim per negara
31. Peringkat tim terbanyak menang
32. Hall of fame juara otomatis (Juara 1, 2, 3, MVP)
33. Bagian pengumuman
34. Banner pengumuman tersemat (bisa ditutup)
35. Banner LIVE global dengan tautan siaran
36. Bar kuota terisi, live

**Pendaftaran**
37. Login Google, dengan cadangan redirect jika popup diblokir
38. Draf form tersimpan otomatis di perangkat
39. Cek ketersediaan nama tim saat mengetik
40. Cek ID game yang sudah dipakai tim lain
41. Deteksi ID ganda dan meter kelengkapan roster langsung
42. Kode negara WhatsApp terisi otomatis
43. Nomor 08xx diubah ke format internasional
44. Tag otomatis huruf kapital
45. Upload logo dan foto dengan pratinjau dan pengecilan otomatis
46. Honeypot anti-bot
47. Penutupan otomatis menurut tanggal, atau manual dari admin
48. Email konfirmasi ke kapten dan notifikasi ke panitia

**Tim, bracket, jadwal**
49. Pencarian tim dan filter negara
50. Urutan A-Z, terbaru, favorit
51. Favorit tim (tersimpan di perangkat)
52. Profil tim dengan rekor menang-kalah dan match berikutnya
53. Tautan langsung ke profil tim
54. Tombol bagikan (Web Share atau salin tautan)
55. Bracket dengan garis penghubung SVG
56. Zoom bracket
57. Cari tim di bracket (jalur disorot)
58. Bracket layar penuh
59. Cetak bracket
60. Banner juara di bracket
61. Jadwal dengan tab Live/Akan datang/Selesai
62. Hitung mundur per match
63. Filter hanya tim favorit
64. Unduh jadwal ke kalender (.ics) dengan alarm 30 menit
65. Notifikasi browser saat tim favorit LIVE
66. Tombol tambah ke kalender dari beranda

**Dashboard tim**
67. Kelengkapan data dalam persen dan daftar tugas
68. Stepper status verifikasi
69. Edit roster, terkunci setelah Confirmed
70. Unduh kartu tim PNG
71. Peringatan jika ada perubahan yang belum disimpan
72. Kelola sampai 3 manager dengan email undangan
73. Edit kontak kapten

**Panel admin**
74. Ringkasan dengan 3 grafik (donat status, batang negara, garis pendaftar per hari)
75. Deteksi masalah otomatis: WA ganda, email ganda, nama/tag mirip, pending lebih dari 48 jam, tanpa logo/foto
76. Verifikasi massal (confirm/reject/pending banyak tim)
77. Admin dapat mengedit roster dan kontak tim
78. Checklist verifikasi dan catatan internal per tim (tidak terlihat tim)
79. Pesan WhatsApp cepat (Confirmed, perbaikan data, pengingat)
80. Pembuat bracket dengan BYE yang aman
81. Walkover satu klik
82. Reset match
83. Tukar tim babak 1
84. Pengumuman: terbit, sematkan, hapus
85. Pengaturan live: buka/tutup pendaftaran, kuota, link siaran, catatan LIVE, MVP, mode pemeliharaan
86. Broadcast email ke Confirmed/Pending/Rejected/semua
87. Penampil audit log
88. Ekspor CSV, JSON, dan cetak daftar tim
89. Pintasan keyboard
90. Tombol sinkron penuh ke Google Sheets

**Keamanan**
91. Penanda unik nama tim dan ID game di Firestore
92. Nama dan ID terkunci setelah Confirmed (di level aturan database)
93. Kontak peserta hanya terbaca pemilik, manager, admin
94. Catatan internal dan audit hanya admin

## B. Google Sheets (12 sheet, terhubung real-time)

**Sheet**
1. Dashboard  2. Teams  3. Players  4. Matches  5. Bracket (visual)  6. Jadwal (otomatis)  7. Antrean Verifikasi  8. Kontak  9. Statistik  10. Checklist  11. Log Aktivitas  12. Pengaturan

**Real-time dan sinkron**
13. Tim baru mendaftar langsung masuk baris Teams dan Players
14. Perubahan roster, profil, foto, manager langsung ikut
15. Perubahan status langsung ikut
16. Skor dan status match langsung ikut
17. Bracket baru langsung mengisi Matches dan menggambar sheet Bracket
18. Tim dihapus, barisnya dibersihkan
19. Sinkron penuh satu klik (dari situs atau menu)
20. Auto-sync tiap 10 menit (trigger)
21. Upsert aman: tim baru tidak lagi menghapus tim lain (bug lama diperbaiki)
22. 7 kolom milik panitia tidak pernah ditimpa
23. Lock antar-proses agar tidak tabrakan
24. Log otomatis setiap aksi
25. Edit dua arah: ubah Status di Sheets, situs dan Firestore ikut
26. Edit dua arah: ubah Catatan untuk tim
27. Batas kuota ditegakkan saat Confirm dari Sheets
28. Email otomatis ke kapten saat status diubah dari Sheets (bisa dimatikan)
29. Otomatis dibatalkan di sel jika gagal sinkron

**Tampilan**
30. Header gelap dengan aksen emas  31. Garis kisi disembunyikan  32. Baris dan kolom dibekukan  33. Baris zebra  34. Filter otomatis  35. Warna tab per jenis sheet  36. Kolom teknis disembunyikan  37. Lebar kolom disetel  38. Tinggi baris untuk gambar  39. Logo tim tampil di sel  40. Foto pemain tampil di sel  41. Nomor WhatsApp bisa diklik  42. Format tanggal dan jam  43. Format persen  44. Header kolom manual berwarna beda  45. Catatan bantuan pada header  46. Proteksi peringatan pada kolom sistem  47. Named range KUOTA dan DataTim

**Validasi**
48. Dropdown Status  49. Checkbox Dihubungi  50. Dropdown Pembayaran  51. Dropdown Prioritas  52. Dropdown status match  53. Checkbox ID Terverifikasi  54. Validasi angka kuota  55. Dropdown TRUE/FALSE

**Pewarnaan otomatis**
56. Status tim 3 warna  57. Nama/tag ganda merah  58. Pemain kurang dari 4 kuning  59. Gradasi kelengkapan  60. Warna pembayaran  61. Prioritas VIP dan Tinggi  62. Dihubungi hijau  63. Email ganda kuning  64. Baris match Live merah  65. Pemenang tebal emas  66. BYE abu miring  67. Final emas  68. Cek ID: DUPLIKAT merah, OK hijau  69. Checklist tercoret  70. Log: GAGAL merah, Pendaftaran baru hijau

**Rumus dan analitik**
71. 15 KPI Dashboard  72. Bar kuota SPARKLINE  73. Tiga grafik (donat, batang, garis)  74. Statistik per negara  75. Pendaftar per hari  76. Statistik pembayaran  77. Skor kelengkapan per tim  78. Deteksi ID game ganda  79. Jadwal urut otomatis  80. Antrean verifikasi otomatis  81. Daftar kontak Confirmed otomatis  82. Match berikutnya dan juara otomatis

**Menu dan alat (menu "JB Tokies")**
83. Menu khusus  84. Sidebar ringkasan (refresh 15 detik)  85. Confirm/Reject/Pending baris terpilih  86. Cek duplikat  87. Salin email Confirmed  88. Gambar ulang bracket  89. Pengingat match lewat email (26 jam ke depan, tidak dobel)  90. Ekspor PDF Dashboard/Teams/Jadwal ke Drive  91. Arsip salinan spreadsheet  92. Bangun ulang tampilan  93. Aktifkan/matikan trigger  94. Buka website dan admin  95. Bantuan

**Email dan keamanan**
96. Template email premium (milik Anda, dipertahankan)  97. Broadcast dengan {tim} dan {kapten}  98. Cek kuota email harian sebelum kirim  99. Teks berawalan = + - @ dinetralkan agar tidak jadi rumus  100. Pembatas frekuensi per pengguna
