
// =====================================================
// CONFIG — satu-satunya file yang perlu kamu edit 🍓
// =====================================================
const CONFIG = {

  // ---------- DATA DIA ----------
  namaLengkap: "Jean Sekar Ardena",
  panggilan: "Pae",

  // ---------- GEMBOK ----------
  password: "26072025",
  petunjukPassword: "Hari pertama kita jadian 'kita' 🤍 (ddmmyyyy)",

  pesanSalah: [
    "Hmmzz… kamu beneran Pae bukan? 🤨",
    "Salah sayangkuu, coba inget-inget lagi deh 😤",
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
      "Pertama hihi aku nakk mengucapkan selamat ulang tahun yaa sayangkuuu 🥹 sehat selalu, panjang umur, dan semoga semua impianmu tercapai 🤍, dan tentunyaa di lancarkan semuwa urusannya, di beri rezekii yang banyaakk 🥹",
      "Kedua aku nakk bilang kaloo aku sayang banget sama kamu hihi mwah, dan aku seneng bangettt bisa kenal sama kamuuu ieu, bisa jadi pacar kamu yang gamteng bgt inii, dan bisa nemenin kamu sampai sekaranggg 🥹",
      "Ketiga, makasihh ya udah sabar sama aku, apalagi pas kita jauhh gini ldr. 821 km emang jauh, tapi kamu selalu deket di hati aku seng hehe 🤍 semoga suatu hari nanti aku bisa kasih kamu pelukan yang selama ini cuma bisa kita bayangin yhh 🥹",
    ],

    penutup: "Selamat ulang tahun, sayangkuu princess 🍓",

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
      tulisan: "Pertama kali kita kenal, kamu langsung jadi incaran aku ehe 🥹",

      potongan: [

        {
          lagu: "birds-call-your-name",
          mulai: 42,
          selesai: 0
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
      tulisan: "gatau mengapa tapii aku udah terpikat sama kamu pandangan pertama anjaayy, tapi aku malu buat bilang ke kamuu, dan masih menjadi milik orang lain sedii 🥹",

      potongan: [

        {
          lagu: "jatuh-suka",
          mulai: 10,
          selesai: 0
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
      tulisan: "Kita jauhhh, tapi dekat di hatii 🤍",

      potongan: [

        {
          lagu: "negoro-angin",
          mulai: 42,
          selesai: 0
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
          selesai: 0
        },

        // Badai mulai mereda
        {
          lagu: "sesi-potret",
          mulai: 39,
          selesai: 0
        },

        // Suasana mulai tenang
        {
          lagu: "titik-nadir",
          mulai: 0,
          selesai: 0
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
          selesai: 0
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
          selesai: 0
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
    "Hehe ngak ada alasan siee aku untuk mencintai kamu, karena aku memang sayang sama kamu ogg 🥹",
    "Hihi apaa yaa alasannyaa, engga taww memangg kamuu yang aku sukakk dan sayangg ii 🥹",
    "Karena kamu bikin aku pengen jadi versi terbaik dari diriku selaluuuu 🥹",
    "Karena denger suara kamu aja, capekku langsung ilang eheh agak alayy plcc 🤍",
    "Karena walau 821 km jauhnya, kamu tetap rumahku hehehe 🏡",
    "Karena kamu sabar banget ngadepin aku yang kadang ngeselin hehe 😝",
    "Karena senyum kamu lucu bangettt, bikin aku senyum-senyum sendiri 🍓",
    "Karena ama kamu, hal biasa jadi terasa spesialll 🤍",
    "Karena aku pengen ketemu, peluk kamu, dan bilang semua ini langsung biar enakkk 🥺",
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

    {
      tanya: "Berapa km jarak kita sekarang?",
      pilihan: ["821 km", "8.021 km", "82 km", "Kayak sebelah rumah"],
      benar: 0,
    },

    {
      tanya: "Kapan kata kita resmi jadi 'kita'?",
      pilihan: ["26 Juli 2025", "17 Agustus 1945", "1 Januari", "Lupa hehe"],
      benar: 0,
    },

    {
      tanya: "Siapa yang paling sayang sama Pae?",
      pilihan: ["Aku 🙋", "Aku juga", "Pastinyaa aku", "gamtengg nyaa ian laa"],
      benar: 3,
    },

  ],

  pesanKuisSalah: [
    "Eitss salah ih 😝",
    "Yakin? coba lagiii 🤭",
    "Kamu ngetes aku ya ieuu 😤",
    "Hehe salah, coba inget-inget lagi tahh 🥹",
    "Awas nyakk kalau salah lagii 😡",
    "Halah mbohh parahh bgtt salahh terus 😤",
    "Senggg tak totookk ihh sengajaa salahinn pastii 😤",
  ],

  // =====================================================
  // KADO TERAKHIR
  // =====================================================

  kado: {
    judul: "Satu lagi…",
    petunjuk: "Coba cek rumah dehh ada apaan ehe 👀"
  },

  // =====================================================
  // WHATSAPP
  // =====================================================

  nomorWA: "6281216459295",

  pesanWA: "si ganteng pacall kamuu!! dd udah buka web nya mwahh",

};
