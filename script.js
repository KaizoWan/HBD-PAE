
// =====================================================
//  SCRIPT — mesin web (tidak perlu diedit)
// =====================================================
const $ = (s) => document.querySelector(s);
const acak = (arr) => arr[Math.floor(Math.random() * arr.length)];
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- PINDAH SCENE ----------
function keScene(id) {
  document.querySelectorAll(".scene").forEach((s) => s.classList.remove("active"));
  $("#" + id).classList.add("active");
}

// ---------- TOAST ----------
let toastTimer;
function toast(teks) {
  const t = $("#toast");
  t.textContent = teks;
  t.classList.add("tampil");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("tampil"), 3000);
}

// ---------- HIASAN MELAYANG ----------
function buatDoodles() {
  const ikon = ["🍓", "🍓", "🤍", "💗", "🎀", "✿"];
  const wadah = $("#doodles");
  const jumlah = window.innerWidth < 700 ? 10 : 18;
  for (let i = 0; i < jumlah; i++) {
    const d = document.createElement("span");
    d.className = "doodle";
    d.textContent = acak(ikon);
    d.style.left = Math.random() * 100 + "vw";
    d.style.fontSize = 14 + Math.random() * 18 + "px";
    d.style.animationDuration = 14 + Math.random() * 16 + "s";
    d.style.animationDelay = -Math.random() * 30 + "s";
    d.style.setProperty("--rot", (Math.random() > 0.5 ? 1 : -1) * 200 + "deg");
    wadah.appendChild(d);
  }
}

// ---------- CONFETTI ----------
function confetti(jumlah = 120) {
  const wadah = $("#confetti");
  const warna = ["#e5566f", "#f9b8c8", "#fde0e7", "#7fbf7f", "#fff6e9"];
  for (let i = 0; i < jumlah; i++) {
    const c = document.createElement("span");
    c.className = "cf";
    if (Math.random() < 0.2) {
      c.textContent = acak(["🍓", "💗", "🤍"]);
      c.style.fontSize = 16 + Math.random() * 14 + "px";
    } else {
      c.style.width = 6 + Math.random() * 6 + "px";
      c.style.height = 10 + Math.random() * 8 + "px";
      c.style.background = acak(warna);
      c.style.borderRadius = Math.random() < 0.5 ? "50%" : "2px";
    }
    c.style.left = Math.random() * 100 + "vw";
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    c.style.animationDelay = Math.random() * 0.8 + "s";
    c.style.setProperty("--dx", (Math.random() * 200 - 100) + "px");
    c.style.setProperty("--rot", (Math.random() * 900 - 450) + "deg");
    wadah.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}

// =====================================================
//  MUSIK KOTAK — dibuat langsung oleh browser (tanpa file)
// =====================================================
const MusikKotak = {
  ctx: null,
  master: null,
  timer: null,
  aktif: false,
  nodes: new Set(),

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.ctx.destination);
  },

  // satu bunyi "ting"
  ting(freq, waktu) {
    const ctx = this.ctx;
    [1, 2, 3].forEach((kali, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq * kali;
      g.gain.setValueAtTime(0, waktu);
      g.gain.linearRampToValueAtTime([1, 0.35, 0.12][i], waktu + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, waktu + 1.4);
      osc.connect(g).connect(this.master);
      this.nodes.add(osc);
      osc.onended = () => {
        this.nodes.delete(osc);
        osc.disconnect();
        g.disconnect();
      };
      osc.start(waktu);
      osc.stop(waktu + 1.5);
    });
  },

  // nada: [[namaNada, ketukan], ...] — "-" berarti jeda
  mainkan(nada, tempo = 0.42) {
    this.init();
    this.stop();
    this.ctx.resume();
    this.aktif = true;

    const satuPutaran = () => {
      let t = this.ctx.currentTime + 0.1;
      let total = 0;

      nada.forEach(([n, ketuk]) => {
        if (n !== "-") this.ting(FREK[n], t);
        t += ketuk * tempo;
        total += ketuk * tempo;
      });

      this.timer = setTimeout(
        () => this.aktif && satuPutaran(),
        total * 1000
      );
    };

    satuPutaran();
  },

  stop() {
    this.aktif = false;
    clearTimeout(this.timer);

    for (const osc of this.nodes) {
      try {
        osc.stop();
      } catch {}
      osc.disconnect();
    }

    this.nodes.clear();
  },

  jeda() {
    this.ctx && this.ctx.suspend();
  },

  lanjut() {
    this.ctx && this.ctx.resume();
  },
};

const FREK = {
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
};

// Happy Birthday (lagu domain publik)
const LAGU_ULTAH = [
  ["G4", 0.75], ["G4", 0.25], ["A4", 1],
  ["G4", 1], ["C5", 1], ["B4", 2],
  ["G4", 0.75], ["G4", 0.25], ["A4", 1],
  ["G4", 1], ["D5", 1], ["C5", 2],
  ["G4", 0.75], ["G4", 0.25], ["G5", 1],
  ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
  ["F5", 0.75], ["F5", 0.25], ["E5", 1],
  ["C5", 1], ["D5", 1], ["C5", 2], ["-", 2],
];

// melodi pelan untuk layar gembok
const LAGU_GEMBOK = [
  ["E5", 1], ["G5", 1], ["C6", 1], ["G5", 1],
  ["A4", 1], ["C5", 1], ["E5", 1], ["C5", 1],
  ["F4", 1], ["A4", 1], ["C5", 1], ["A4", 1],
  ["G4", 1], ["B4", 1], ["D5", 1], ["B4", 1],
];

// =====================================================
//  PEMUTAR LAGU (mp3) + MINI PLAYER
// =====================================================
const Pemutar = {
  audio: new Audio(),
  mode: null, // "kotak" | "lagu"
  fadeTimer: null,
  request: 0,
  ready: null,
  onTime: [], // dipakai tahap 3

  tampilkan(judul, artis) {
    $("#player-judul").textContent = judul;
    $("#player-artis").textContent = artis;
    $("#player").classList.add("tampil");
  },

  musikKotak(nada, tempo) {
    this.berhentiLagu();
    this.mode = "kotak";
    MusikKotak.mainkan(nada, tempo);
    this.tampilkan("musik kotak", "🎶");
    this.updateTombol(true);
  },

  // putar lagu dari detik tertentu, dengan fade in
  lagu(id, mulai = 0) {
    const data = CONFIG.lagu[id];

    if (!data) {
      return toast("Lagu tidak ditemukan: " + id);
    }

    this.berhentiLagu();
    MusikKotak.stop();

    const token = this.request;

    this.mode = "lagu";
    this.audio.src = data.file;
    this.audio.volume = 0;

    this.ready = () => {
      if (token !== this.request) return;

      this.ready = null;

      this.audio.currentTime = Math.max(
        0,
        Math.min(mulai, this.audio.duration || mulai)
      );
    };

    this.audio.addEventListener(
      "loadedmetadata",
      this.ready,
      { once: true }
    );

    this.tampilkan(data.judul, data.artis);

    this.audio.play().then(() => {
      if (token === this.request) {
        this.fade(1, 850);
      }
    }).catch(() => {
      if (token === this.request) {
        this.audio.volume = 1;
        this.updateTombol(false);
      }
    });
  },

  fade(target, durasi) {
    clearInterval(this.fadeTimer);

    return new Promise((selesai) => {
      const awal = this.audio.volume;
      const langkah = 30;
      let i = 0;

      this.fadeTimer = setInterval(() => {
        i++;

        this.audio.volume = Math.min(
          1,
          Math.max(
            0,
            awal + (target - awal) * (i / langkah)
          )
        );

        if (i >= langkah) {
          clearInterval(this.fadeTimer);
          selesai();
        }
      }, durasi / langkah);
    });
  },

  berhentiLagu() {
    this.request++;

    if (this.ready) {
      this.audio.removeEventListener(
        "loadedmetadata",
        this.ready
      );
    }

    this.ready = null;
    clearInterval(this.fadeTimer);
    this.audio.pause();
  },

  toggle() {
    if (this.mode === "kotak") {
      const jalan = MusikKotak.ctx.state === "running";

      jalan
        ? MusikKotak.jeda()
        : MusikKotak.lanjut();

      this.updateTombol(!jalan);

    } else if (this.mode === "lagu") {

      this.audio.paused
        ? this.audio.play().catch(() =>
            toast("Tap lagi untuk memutar musik 🎵")
          )
        : this.audio.pause();
    }
  },

  updateTombol(jalan) {
    $("#btn-play").textContent = jalan ? "⏸" : "▶";
    $("#vinyl").classList.toggle("muter", jalan);
  },
};

Pemutar.audio.addEventListener("play", () => {
  Pemutar.updateTombol(true);
});

Pemutar.audio.addEventListener("pause", () => {
  Pemutar.updateTombol(false);
});

Pemutar.audio.addEventListener("timeupdate", () => {
  Pemutar.onTime.forEach((fn) => {
    fn(Pemutar.audio.currentTime);
  });
});

Pemutar.audio.addEventListener("error", () => {
  if (Pemutar.mode === "lagu") {
    toast(
      "File lagu tidak ketemu: " +
      Pemutar.audio.src.split("/").pop()
    );
  }
});

$("#btn-play").addEventListener("click", () => {
  Pemutar.toggle();
});

// =====================================================
//  SCENE 0 — GEMBOK
// =====================================================
function initGembok() {
  $("#petunjuk").textContent = CONFIG.petunjukPassword;

  const input = $("#input-pass");
  const gembok = $("#gembok");

  let salahKe = 0;
  let musikMulai = false;
  let membuka = false;

  // Musik mulai saat pertama menyentuh kolom password.
  // Browser melarang suara sebelum ada interaksi.
  const mulaiMusik = () => {
    if (musikMulai) return;

    musikMulai = true;
    Pemutar.musikKotak(LAGU_GEMBOK, 0.38);
  };

  input.addEventListener("focus", mulaiMusik);
  input.addEventListener("keydown", mulaiMusik);

  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "");
  });

  $("#form-gembok").addEventListener("submit", (e) => {
    e.preventDefault();

    if (membuka) return;

    mulaiMusik();

    if (input.value === CONFIG.password) {

      membuka = true;

      input.disabled = true;
      $("#form-gembok button").disabled = true;

      MusikKotak.stop();

      $("#pesan-salah").textContent = "";

      gembok.classList.add("terbuka");
      input.blur();

      setTimeout(() => {
        keScene("scene-lilin");
        Pemutar.musikKotak(LAGU_ULTAH, 0.42);
      }, 1200);

    } else {

      $("#pesan-salah").textContent =
        CONFIG.pesanSalah[
          salahKe % CONFIG.pesanSalah.length
        ];

      salahKe++;

      gembok.classList.remove("goyang");
      void gembok.offsetWidth;
      gembok.classList.add("goyang");

      input.value = "";
    }
  });
}

// =====================================================
//  SCENE 1 — TIUP LILIN
// =====================================================
function initLilin() {

  let sudahDitiup = false;
  let streamMic = null;
  let ctx = null;
  let raf = 0;
  let hitung = 0;

  const stopMic = () => {

    cancelAnimationFrame(raf);

    if (streamMic) {
      streamMic.getTracks().forEach(t => t.stop());
    }

    if (ctx && ctx.state !== "closed") {
      ctx.close().catch(() => {});
    }
  };

  const tiup = () => {

    if (sudahDitiup) return;

    hitung++;

    $("#status-tiup").textContent = [
      "",
      "ups belum mati! sekali lagi 🤭 (1/3)",
      "dikit lagiii 💗 (2/3)",
      "yeayyy! (3/3)"
    ][hitung];

    const wrap = $("#lilin-wrap");

    wrap.classList.remove("hembus");
    void wrap.offsetWidth;
    wrap.classList.add("hembus");

    // Tiupan pertama dan kedua belum memadamkan lilin.
    if (hitung < 3) return;

    // Tiupan ketiga berhasil.
    sudahDitiup = true;

    stopMic();

    // Padamkan lilin satu per satu.
    document.querySelectorAll(".lilin").forEach((l, i) => {
      setTimeout(() => {
        l.classList.add("mati");
      }, i * 180);
    });

    setTimeout(() => {

      confetti(140);

      const j = $("#judul-lilin");

      j.textContent = `Happy Birthday, ${CONFIG.panggilan}! 🍓`;
      j.classList.add("ultah");

      $("#aksi-lilin").classList.add("tersembunyi");

    }, 700);

    setTimeout(() => {
      $("#btn-ke-surat").classList.remove("tersembunyi");
    }, 2600);
  };

  // Tap langsung pada lilin.
  $("#lilin-wrap").addEventListener("click", tiup);

  // Alternatif tiup manual.
  $("#btn-tap-tiup").addEventListener("click", tiup);

  // Tiup lewat microphone.
  $("#btn-mic").addEventListener("click", async () => {

    const btn = $("#btn-mic");

    if (btn.disabled || sudahDitiup) return;

    btn.disabled = true;

    try {

      streamMic = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: false,
          echoCancellation: false,
          autoGainControl: false
        }
      });

      if (sudahDitiup) {
        stopMic();
        return;
      }

    } catch {

      btn.disabled = false;

      toast("Mic tidak bisa dipakai, tap lilinnya aja ya 🕯️");

      return;
    }

    $("#btn-mic").textContent = "tiup sekarang! 🌬️";

    ctx = new (
      window.AudioContext ||
      window.webkitAudioContext
    )();

    await ctx.resume().catch(() => {});

    const analyser = ctx.createAnalyser();

    analyser.fftSize = 512;

    ctx.createMediaStreamSource(streamMic).connect(analyser);

    const data = new Uint8Array(analyser.fftSize);

    let kuatSejak = null;
    let quiet = null;
    let armed = true;

    const cek = () => {

      if (sudahDitiup) return;

      analyser.getByteTimeDomainData(data);

      let jumlah = 0;

      for (const v of data) {
        jumlah += ((v - 128) / 128) ** 2;
      }

      const volume = Math.sqrt(jumlah / data.length);

      // Api bergoyang semakin kencang saat ditiup.
      document.querySelectorAll(".api").forEach((a) => {
        a.style.setProperty(
          "--besar",
          Math.max(0.5, 1 - volume * 2).toFixed(2)
        );
      });

      // Sensitivitas dibuat lebih ringan.
      if (volume > 0.018) {

        quiet = null;

        kuatSejak = kuatSejak || performance.now();

        if (
          armed &&
          performance.now() - kuatSejak > 65
        ) {
          armed = false;
          tiup();
        }

      } else {

        kuatSejak = null;

        quiet = quiet || performance.now();

        // Memberikan jeda agar satu tiupan
        // tidak langsung terhitung tiga kali.
        if (performance.now() - quiet > 150) {
          armed = true;
        }
      }

      if (!sudahDitiup) {
        raf = requestAnimationFrame(cek);
      }
    };

    cek();
  });

  $("#btn-ke-surat").addEventListener("click", () => {

    if ($("#scene-surat").classList.contains("active")) {
      return;
    }

    keScene("scene-surat");

    Pemutar.lagu(
      CONFIG.surat.lagu,
      CONFIG.surat.mulai
    );
  });
}

// =====================================================
//  SCENE 2 — SURAT
// =====================================================
function initSurat() {

  const amplop = $("#amplop");
  const isi = $("#surat-isi");

  let sudahBuka = false;
  let percepat = false;

  amplop.addEventListener("click", async () => {

    if (sudahBuka) return;

    sudahBuka = true;

    amplop.classList.add("buka");

    $("#petunjuk-amplop").classList.add("tersembunyi");

    await tunggu(1500);

    amplop.classList.add("tersembunyi");

    $("#surat").classList.remove("tersembunyi");

    ketikSurat();
  });

  $("#surat").addEventListener("click", (e) => {

    if (e.target.id !== "btn-ke-cerita") {
      percepat = true;
    }
  });

  async function ketik(teks, elemen) {

    const kursor = document.createElement("span");

    kursor.className = "kursor-ketik";

    elemen.appendChild(kursor);

    for (const huruf of teks) {

      kursor.before(huruf);

      if (!percepat) {

        const jeda = ".,!?…".includes(huruf)
          ? 260
          : 38;

        await tunggu(jeda);
      }

      $("#surat").scrollTop = $("#surat").scrollHeight;
    }

    kursor.remove();
  }

  async function ketikSurat() {

    const s = CONFIG.surat;

    const bagian = [
      s.pembuka,
      ...s.paragraf,
      s.penutup
    ];

    for (let i = 0; i < bagian.length; i++) {

      await ketik(
        bagian[i] +
        (i < bagian.length - 1 ? "\n\n" : ""),
        isi
      );

      if (!percepat) {
        await tunggu(400);
      }
    }

    const ttd = document.createElement("span");

    ttd.className = "ttd";

    isi.appendChild(ttd);

    await ketik(s.tandaTangan, ttd);

    $("#surat-skip").classList.add("tersembunyi");

    $("#btn-ke-cerita").classList.remove("tersembunyi");

    $("#surat").scrollTop = $("#surat").scrollHeight;
  }

  $("#btn-ke-cerita").addEventListener("click", () => {
    keScene("scene-cerita");
  });
}

// =====================================================
//  JALANKAN WEBSITE
// =====================================================
document.title = `Untuk ${CONFIG.panggilan} 🍓`;

buatDoodles();
initGembok();
initLilin();
initSurat();
