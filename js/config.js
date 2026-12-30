// =====================================================================
//  KONFIGURASI TURNAMEN: edit semua teks, tanggal, hadiah di sini saja.
//  Tidak perlu menyentuh file lain untuk mengganti informasi.
// =====================================================================
window.JB = {
  FIREBASE: {
    apiKey: "AIzaSyBoRlPjo5A6UNYi3jU9uVkSVHx9i_w-R6k",
    authDomain: "jb-tokies-squad-tour-2027.firebaseapp.com",
    databaseURL: "https://jb-tokies-squad-tour-2027-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "jb-tokies-squad-tour-2027",
    storageBucket: "jb-tokies-squad-tour-2027.firebasestorage.app",
    messagingSenderId: "998590564637",
    appId: "1:998590564637:web:ca35023b4202fc72ec79f4",
    measurementId: "G-6RPJ7V1QLC"
  },
  API_URL: "https://script.google.com/macros/s/AKfycbx8c07jWs7PoWs9jstXLnWLNYgFSuxha7gQ-RVfojWhKOSrBeqZQTJ_7xuu6dvEhTpx/exec",

  // ---------- Identitas ----------
  NAME: "WARZONE RIVALS Squad Tournament #1",
  ORG: "JB Tokies",
  GAME: "Blood Strike",
  MODE: "Squad Fight 4v4",
  TAGLINE: "Empat pemain per tim, satu arena, tanpa battle royale.",
  DESC: "Turnamen nasional 4v4 squad fight Blood Strike by JB Tokies. Terbuka untuk tim dari negara lain. Daftar online, bracket live.",

  // ---------- Angka utama ----------
  SLOTS: 32,                                   // kuota tim (samakan dengan Code.gs)
  PRIZE: "7.500 Gold",
  REG_OPEN: "28 Desember 2026",
  REG_CLOSE: "24 Januari 2027",
  START: "26 Januari 2027",
  FINAL: "31 Januari 2027",
  REG_CLOSE_ISO: "2027-01-24T23:59:00+07:00",  // dipakai hitung mundur dan penutupan form
  START_ISO: "2027-01-26T09:00:00+07:00",
  TIMEZONE: "WIB (UTC+7)",
  FORMAT: "Single elimination · Bo1 · Final Bo5",
  FEE: "Gratis",                               // ubah jika ada biaya, misal "Rp 50.000 per tim"

  PRIZES: [["Juara 1", "3.500 Gold"], ["Juara 2", "2.500 Gold"], ["Juara 3", "1.500 Gold"]],

  TIMELINE: [["28 Des", "Pendaftaran dibuka", "Kuota 32 tim."], ["24 Jan", "Pendaftaran ditutup", "Pukul 23.59 WIB."], ["25 Jan", "Bracket dirilis", "Setelah verifikasi roster."], ["26 Jan", "Babak 32 besar", "Jadwal per match ada di halaman Jadwal."], ["31 Jan", "Final", "Grand final Bo5 dan MVP."]],
  ROUNDS: [["Babak 32 besar", "Bo1", "26 Jan"], ["Babak 16 besar", "Bo2", "28 Jan"], ["Perempat final", "Bo3", "29 Jan"], ["Semifinal", "Bo3", "30 Jan"], ["Final", "Bo5", "31 Jan"]],

  // ---------- Kontak dan komunitas (kosong = tombol disembunyikan) ----------
  EMAIL: "sabadaorganizer@gmail.com",
  DISCORD_URL: "", WA_URL: "https://chat.whatsapp.com/KrfFj1oZWD25q0KWYAYT1x?s=cl&p=a&iam=2", RULEBOOK_URL: "",
  INSTAGRAM_URL: "", YOUTUBE_URL: "", TIKTOK_URL: "https://tiktok.com/@mamastokies",
  STREAM_URL: "",                              // link siaran langsung (YouTube/TikTok/Twitch)

  // ---------- Sponsor: [nama, url gambar]. Kosongkan jika belum ada ----------
  SPONSORS: [["bloodstrike","img/LOGO122.png"],["netease","img/netis-removebg.png"],["sabada organizer","img/20260104_202807.png"]],

  NATIONS: { Indonesia: "id", Malaysia: "my", Singapura: "sg", Filipina: "ph", Thailand: "th", Vietnam: "vn", Bangladesh: "bd", "Sri Lanka": "lk", India: "in", Brunei: "bn", Lainnya: "" },

  FAQ: [
    ["Apakah tim dari luar Indonesia boleh ikut?", "Boleh. Turnamen berskala nasional, tetapi semua negara diterima selama pemain bisa bermain di server yang ditentukan panitia dan memahami bahasa komunikasi panitia (Indonesia atau Inggris)."],
    ["Berapa pemain per tim?", "4 pemain inti dan maksimal 2 cadangan. Pemain cadangan hanya boleh masuk lewat izin panitia di antara dua game."],
    ["Apakah ada biaya pendaftaran?", "Biaya pendaftaran: {FEE}. Ketentuan tambahan, jika ada, diumumkan panitia di Discord dan WhatsApp. Pendaftaran lewat situs ini hanya mengirim data tim."],
    ["Kapan status tim berubah jadi Confirmed?", "Setelah panitia mengecek roster dan ID game, biasanya maksimal 2 hari kerja. Anda menerima email otomatis dan status berubah di Dashboard."],
    ["Mengapa tim saya ditolak (Rejected)?", "Penyebab umum: ID game tidak valid, foto atau logo tidak layak, nama tim melanggar aturan, atau data ganda. Email berisi alasan dari panitia dikirim ke kapten. Perbaiki data lalu hubungi panitia."],
    ["Bagaimana kalau pemain perlu diganti?", "Sebelum Confirmed, ubah sendiri lewat Dashboard. Setelah Confirmed, nama dan ID terkunci. Hubungi panitia sebelum babak pertama dimulai."],
    ["Bisa menambah manager tim?", "Bisa. Kapten menambahkan sampai 3 manager lewat Dashboard. Manager masuk dengan email Google yang didaftarkan dan dapat mengganti foto dan logo."],
    ["Bagaimana mengganti foto atau logo?", "Buka Dashboard, klik gambar yang ingin diganti, lalu pilih file baru. Format PNG, JPG, atau WebP maksimal 10 MB. Gambar dikecilkan otomatis."],
    ["Di mana melihat jadwal dan hasil pertandingan?", "Halaman Bracket dan Jadwal diperbarui langsung tanpa perlu refresh. Pertandingan yang sedang berjalan ditandai LIVE."],
    ["Apa yang terjadi kalau tim tidak hadir?", "Keterlambatan lebih dari 10 menit dapat berujung kemenangan walkover untuk lawan. Tim yang tidak hadir sama sekali dinyatakan kalah walkover."],
    ["Siapa yang bisa melihat nomor WhatsApp dan email saya?", "Hanya panitia. Publik hanya melihat nama tim, tag, negara, logo, serta nama dan foto pemain."],
    ["Daftar sudah tapi tidak ada email masuk?", "Cek folder spam. Jika tetap tidak ada, buka Dashboard: status tim selalu tampil di sana, lalu hubungi panitia dengan kode tim Anda."]
  ]
};
