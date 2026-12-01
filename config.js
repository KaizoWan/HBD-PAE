// =====================================================
//  CONFIG — satu-satunya file yang perlu kamu edit 🍓
//  Semua angka "mulai" & "selesai" (detik) isi pakai atur-detik.html
// =====================================================
const CONFIG = {
  // ---------- DATA DIA ----------
  namaLengkap: "Jean Sekar Ardena",
  panggilan: "Pae",

  // ---------- GEMBOK ----------
  password: "26072025", // ddmmyyyy
  petunjukPassword: "Hari pertama kita jadi 'kita' 🤍 (ddmmyyyy)",
  pesanSalah: [
    "Hmm… kamu beneran Pae bukan? 🤨",
    "Salah sayang, coba inget-inget lagi 😤",
    "Masa lupa sih hari itu… 🥲",
    "Petunjuk: bulan Juli, tahun 2025 👀",
  ],

  // ---------- FOTO ----------
  // Ganti nama foto jadi 001.jpg, 002.jpg, ... 226.jpg
  foto: { jumlah: 226, folder: "foto/", format: ".jpg" },

  // ---------- LDR (bab Jarak) ----------
  jarak: {
    kotaKamu: "Malang",
    kotaDia: "Jakarta",
    km: 821,
    tulisan: "821 km, belum pernah ketemu… tapi tetap kamu 🤍",
    penutup: "suatu hari nanti, 0 km",
  },

  // ---------- DAFTAR LAGU (nama file harus persis sama) ----------
  lagu: {
    "the-cure":             { judul: "The Cure",             artis: "Olivia Rodrigo",               file: "lagu/the-cure.mp3" },
    "birds-call-your-name": { judul: "Birds Call Your Name", artis: "Nicole Rossi",                 file: "lagu/birds-call-your-name.mp3" },
    "titik-nadir":          { judul: "Titik Nadir",          artis: "Kahitna feat. Monita Tahalea", file: "lagu/titik-nadir.mp3" },
    "negoro-angin":         { judul: "Negoro Angin",         artis: "Denny Caknan",                 file: "lagu/negoro-angin.mp3" },
    "2001x":                { judul: "2001x",                artis: "Adrian Khalif",                file: "lagu/2001x.mp3" },
    "sesi-potret":          { judul: "Sesi Potret",          artis: "Enau feat. Ari Lesmana",       file: "lagu/sesi-potret.mp3" },
    "penjaga-hati":         { judul: "Penjaga Hati",         artis: "Nadhif Basalamah",             file: "lagu/penjaga-hati.mp3" },
    "jatuh-suka":           { judul: "Jatuh Suka",           artis: "Tulus",                        file: "lagu/jatuh-suka.mp3" },
    "shape-of-my-heart":    { judul: "Shape of My Heart",    artis: "Backstreet Boys",              file: "lagu/shape-of-my-heart.mp3" },
  },

  // ---------- SURAT (lagu: Shape of My Heart) ----------
  surat: {
    lagu: "shape-of-my-heart",
    mulai: 0, // lagu mulai dari detik ke berapa
    pembuka: "Haii Pae,",
    paragraf: [
      "Tulis paragraf pertama di sini…",
      "Paragraf kedua…",
    ],
    penutup: "Selamat ulang tahun, sayang 🍓",
    tandaTangan: "— Ridwan",
  },

  // ---------- CERITA KITA (dipakai tahap 3) ----------
  // tiap bab bisa punya lebih dari satu potongan lagu
  // lirik: baris yang tampil besar di layar (isi sendiri, boleh kosong)
  bab: [
    {
      judul: "Awal kenal", mood: "manis", tulisan: "Tulis kalimat pendek…",
      potongan: [{ lagu: "birds-call-your-name", mulai: 0, selesai: 0, lirik: ["and i hope and i pray", "you gave me butterflies"] }],
    },
    {
      judul: "Jatuh cinta", mood: "senang", tulisan: "Tulis kalimat pendek…",
      potongan: [{ lagu: "jatuh-suka", mulai: 0, selesai: 0, lirik: [] }],
    },
    {
      judul: "Jarak", mood: "jarak", tulisan: "",
      potongan: [{ lagu: "negoro-angin", mulai: 0, selesai: 0, lirik: [] }],
    },
    {
      judul: "Badai", mood: "badai", tulisan: "Tulis kalimat pendek…",
      potongan: [
        { lagu: "the-cure", mulai: 0, selesai: 0, lirik: ["but my head is full", "it'll never be the cure"] },
        { lagu: "sesi-potret", mulai: 0, selesai: 0, lirik: [] },
        { lagu: "titik-nadir", mulai: 0, selesai: 0, lirik: [] },
      ],
    },
    {
      judul: "Baikan", mood: "baikan", tulisan: "Tulis kalimat pendek…",
      potongan: [{ lagu: "2001x", mulai: 0, selesai: 0, lirik: [] }],
    },
    {
      judul: "Sekarang & nanti", mood: "bahagia", tulisan: "Tulis kalimat pendek…",
      potongan: [{ lagu: "penjaga-hati", mulai: 0, selesai: 0, lirik: [] }],
    },
  ],

  // lagu untuk toples, kuis, kado
  laguMainMain: { lagu: "birds-call-your-name", mulai: 0 },
  // lagu credit penutup
  laguCredit: { lagu: "penjaga-hati", mulai: 0 },

  // ---------- TOPLES ALASAN ----------
  alasan: [
    "Tulis alasan pertama…",
    "Tulis alasan kedua…",
  ],

  // ---------- KUIS ----------
  // benar = nomor urut pilihan yang benar (mulai dari 0)
  kuis: [
    {
      tanya: "Siapa yang chat duluan?",
      pilihan: ["Aku", "Kamu", "Kucing tetangga", "Jempolku kepencet"],
      benar: 0,
    },
  ],
  pesanKuisSalah: ["Eitss salah 😝", "Yakin? coba lagi 🤭", "Kamu ngetes aku ya 😤"],

  // ---------- KADO TERAKHIR ----------
  kado: { judul: "Satu lagi…", petunjuk: "Coba cek ___ deh 👀" },

  // ---------- WHATSAPP ----------
  nomorWA: "6281216459295",
  pesanWA: "Ridwan!! aku udah buka web-nya 🥹",
};