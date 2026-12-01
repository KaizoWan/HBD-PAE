
// =====================================================
// CONFIG — satu-satunya file yang perlu kamu edit 🍓
// =====================================================
const CONFIG = {

  // ---------- DATA DIA ----------
  namaLengkap: "Jean Sekar Ardena",
  panggilan: "Pae",

  // ---------- GEMBOK ----------
  password: "26072025",
  petunjukPassword: "Hari pertama kita jadi 'kita' 🤍 (ddmmyyyy)",

  pesanSalah: [
    "Hmm… kamu beneran Pae bukan? 🤨",
    "Salah sayang, coba inget-inget lagi 😤",
    "Masa lupa sih hari itu… 🥲",
    "Petunjuk: bulan Juli, tahun 2025 👀",
  ],

  // ---------- FOTO ----------
  foto: {
    jumlah: 226,
    folder: "foto/",
    format: ".jpg"
  },

  // ---------- LDR ----------
  jarak: {
    kotaKamu: "Malang",
    kotaDia: "Jakarta",
    km: 821,
    tulisan: "821 km, belum pernah ketemu… tapi tetap kamu 🤍",
    penutup: "suatu hari nanti, 0 km",
  },

  // =====================================================
  // DAFTAR LAGU
  // =====================================================
  lagu: {

    "the-cure": {
      judul: "The Cure",
      artis: "Olivia Rodrigo",
      file: "lagu/the-cure.mp3"
    },

    "birds-call-your-name": {
      judul: "Birds Call Your Name",
      artis: "Nicole Rossi",
      file: "lagu/birds-call-your-name.mp3"
    },

    "titik-nadir": {
      judul: "Titik Nadir",
      artis: "Kahitna feat. Monita Tahalea",
      file: "lagu/titik-nadir.mp3"
    },

    "negoro-angin": {
      judul: "Negoro Angin",
      artis: "Denny Caknan",
      file: "lagu/negoro-angin.mp3"
    },

    "2001x": {
      judul: "2001x",
      artis: "Adrian Khalif",
      file: "lagu/2001x.mp3"
    },

    "sesi-potret": {
      judul: "Sesi Potret",
      artis: "Enau feat. Ari Lesmana",
      file: "lagu/sesi-potret.mp3"
    },

    "penjaga-hati": {
      judul: "Penjaga Hati",
      artis: "Nadhif Basalamah",
      file: "lagu/penjaga-hati.mp3"
    },

    "jatuh-suka": {
      judul: "Jatuh Suka",
      artis: "Tulus",
      file: "lagu/jatuh-suka.mp3"
    },

    "shape-of-my-heart": {
      judul: "Shape of My Heart",
      artis: "Backstreet Boys",
      file: "lagu/shape-of-my-heart.mp3"
    },

  },

  // =====================================================
  // SURAT
  // Shape of My Heart — mulai 00:48
  // =====================================================

  surat: {

    lagu: "shape-of-my-heart",
    mulai: 48,

    pembuka: "Haii Pae,",

    paragraf: [
      "Pertama hihi aku mau mengucapkan selamat ulang tahun yaa sayangku 🥹 sehat selalu, panjang umur, dan semoga semua impianmu tercapai 🤍",
      "Kedua tetapi aku mau bilang kalau aku sayang banget sama kamu, dan aku seneng banget bisa kenal sama kamu, bisa jadi pacar kamu, dan bisa nemenin kamu sampai sekarang 🥹",
    ],

    penutup: "Selamat ulang tahun, sayang 🍓",

    tandaTangan: "— si ganteng pacall kamuu",

  },

  // =====================================================
  // CERITA KITA
  // =====================================================
  // mulai   = detik awal lagu
  // selesai = detik akhir lagu
  //
  // Jika selesai masih 0, durasi mengikuti
  // pengaturan default pada cerita.js.
  // =====================================================

  bab: [

    // =================================================
    // BAB 1 — AWAL KENAL
    // Birds Call Your Name — mulai 00:42
    // =================================================

    {
      judul: "Awal kenal",
      mood: "manis",
      tulisan: "Pertama kali kita kenal, aku langsung suka sama kamu 🥹",

      potongan: [

        {
          lagu: "birds-call-your-name",
          mulai: 42,
          selesai: 0,

          lirik: [
            "and i hope and i pray",
            "you gave me butterflies"
          ]
        },

      ],
    },

    // =================================================
    // BAB 2 — JATUH CINTA
    // Jatuh Suka — mulai 00:10
    // =================================================

    {
      judul: "Jatuh cinta",
      mood: "senang",
      tulisan: "Pertama kali aku kenal kamu aku udah jatuh cinta sama kamu, tapi aku malu buat bilang ke kamu, dan masih menjadi milik orang lain 🥹",

      potongan: [

        {
          lagu: "jatuh-suka",
          mulai: 10,
          selesai: 0,
          lirik: []
        },

      ],
    },

    // =================================================
    // BAB 3 — JARAK
    // Negoro Angin — mulai 00:42
    // =================================================

    {
      judul: "Jarak",
      mood: "jarak",
      tulisan: "Kita jauh, tapi hati tetap dekat 🤍",

      potongan: [

        {
          lagu: "negoro-angin",
          mulai: 42,
          selesai: 0,
          lirik: []
        },

      ],
    },

    // =================================================
    // BAB 4 — BADAI
    //
    // The Cure    — mulai 01:10
    // Sesi Potret — mulai 00:39
    // Titik Nadir — mulai 00:00
    // =================================================

    {
      judul: "Badai",
      mood: "badai",
      tulisan: "Hehe ini pas sedih aja 🥹",

      potongan: [

        // Badai pertama
        {
          lagu: "the-cure",
          mulai: 70,
          selesai: 0,

          lirik: [
            "but my head is full",
            "it'll never be the cure"
          ]
        },

        // Badai mulai mereda
        {
          lagu: "sesi-potret",
          mulai: 39,
          selesai: 0,
          lirik: []
        },

        // Suasana mulai tenang
        {
          lagu: "titik-nadir",
          mulai: 0,
          selesai: 0,
          lirik: []
        },

      ],
    },

    // =================================================
    // BAB 5 — BAIKAN
    // 2001x — mulai 02:06
    // =================================================

    {
      judul: "Baikan",
      mood: "baikan",
      tulisan: "Ini setelah kita baikan, hehe 🤍",

      potongan: [

        {
          lagu: "2001x",
          mulai: 126,
          selesai: 0,
          lirik: []
        },

      ],
    },

    // =================================================
    // BAB 6 — SEKARANG & NANTI
    // Penjaga Hati — mulai 00:32
    // =================================================

    {
      judul: "Sekarang & nanti",
      mood: "bahagia",
      tulisan: "Semoga di masa depan kita bisa ketemu, dan bisa selalu bareng 🤍",

      potongan: [

        {
          lagu: "penjaga-hati",
          mulai: 32,
          selesai: 0,
          lirik: []
        },

      ],
    },

  ],

  // =====================================================
  // LAGU TOPLES, KUIS, DAN KADO
  // Birds Call Your Name — mulai 00:42
  // =====================================================

  laguMainMain: {
    lagu: "birds-call-your-name",
    mulai: 42
  },

  // =====================================================
  // LAGU CREDIT PENUTUP
  // Penjaga Hati — mulai 00:32
  // =====================================================

  laguCredit: {
    lagu: "penjaga-hati",
    mulai: 32
  },

  // =====================================================
  // TOPLES ALASAN
  // =====================================================

  alasan: [
    "Hehe ngak ada alasan aku untuk mencintai kamu, karena aku memang sayang sama kamu 🥹",
    "Hihi apaa yaa alasannyaa, engga taww memangg kamuu yang aku cintaa 🥹",
  ],

  // =====================================================
  // KUIS
  // =====================================================

  kuis: [

    {
      tanya: "Siapa yang chat duluan?",

      pilihan: [
        "Aku",
        "Kamu",
        "Kucing tetangga",
        "Jempolku kepencet"
      ],

      benar: 0,
    },

  ],

  pesanKuisSalah: [
    "Eitss salah 😝",
    "Yakin? coba lagi 🤭",
    "Kamu ngetes aku ya 😤"
  ],

  // =====================================================
  // KADO TERAKHIR
  // =====================================================

  kado: {
    judul: "Satu lagi…",
    petunjuk: "Coba cek ___ deh 👀"
  },

  // =====================================================
  // WHATSAPP
  // =====================================================

  nomorWA: "6281216459295",

  pesanWA: "si ganteng pacall kamuu!! aku udah buka web-nya 🥹",

};
