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
      this.timer = setTimeout(() => this.aktif && satuPutaran(), total * 1000);
    };
    satuPutaran();
  },
  stop() {
    this.aktif = false;
    clearTimeout(this.timer);
  },
  jeda() { this.ctx && this.ctx.suspend(); },
  lanjut() { this.ctx && this.ctx.resume(); },
};

const FREK = {
  F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33,
  E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, C6: 1046.5,
};
// Happy Birthday (lagu domain publik)
const LAGU_ULTAH = [
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
  ["G4", 0.75], ["G4", 0.25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
  ["F5", 0.75], ["F5", 0.25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2], ["-", 2],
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
  async lagu(id, mulai = 0) {
    const data = CONFIG.lagu[id];
    if (!data) return toast("Lagu '" + id + "' tidak ada di config.js");
    MusikKotak.stop();
    if (this.mode === "lagu" && !this.audio.paused) await this.fade(0, 900);
    this.mode = "lagu";
    this.audio.src = data.file;
    this.audio.volume = 0;
    const siap = () => {
      this.audio.currentTime = mulai;
      this.audio.play().catch(() => {});
      this.fade(1, 1200);
    };
    this.audio.addEventListener("loadedmetadata", siap, { once: true });
    this.tampilkan(data.judul, data.artis);
  },

  fade(target, durasi) {
    clearInterval(this.fadeTimer);
    return new Promise((selesai) => {
      const awal = this.audio.volume;
      const langkah = 30;
      let i = 0;
      this.fadeTimer = setInterval(() => {
        i++;
        this.audio.volume = Math.min(1, Math.max(0, awal + (target - awal) * (i / langkah)));
        if (i >= langkah) {
          clearInterval(this.fadeTimer);
          selesai();
        }
      }, durasi / langkah);
    });
  },

  berhentiLagu() {
    clearInterval(this.fadeTimer);
    this.audio.pause();
  },

  toggle() {
    if (this.mode === "kotak") {
      const jalan = MusikKotak.ctx.state === "running";
      jalan ? MusikKotak.jeda() : MusikKotak.lanjut();
      this.updateTombol(!jalan);
    } else if (this.mode === "lagu") {
      this.audio.paused ? this.audio.play() : this.audio.pause();
    }
  },

  updateTombol(jalan) {
    $("#btn-play").textContent = jalan ? "⏸" : "▶";
    $("#vinyl").classList.toggle("muter", jalan);
  },
};

Pemutar.audio.addEventListener("play", () => Pemutar.updateTombol(true));
Pemutar.audio.addEventListener("pause", () => Pemutar.updateTombol(false));
Pemutar.audio.addEventListener("timeupdate", () => {
  Pemutar.onTime.forEach((fn) => fn(Pemutar.audio.currentTime));
});
Pemutar.audio.addEventListener("error", () => {
  if (Pemutar.mode === "lagu") toast("File lagu tidak ketemu: " + Pemutar.audio.src.split("/").pop());
});
$("#btn-play").addEventListener("click", () => Pemutar.toggle());

// =====================================================
//  SCENE 0 — GEMBOK
// =====================================================
function initGembok() {
  $("#petunjuk").textContent = CONFIG.petunjukPassword;
  const input = $("#input-pass");
  const gembok = $("#gembok");
  let salahKe = 0;
  let musikMulai = false;

  // musik kotak mulai saat dia pertama kali menyentuh kolom password
  // (browser melarang suara sebelum ada interaksi)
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
    mulaiMusik();
    if (input.value === CONFIG.password) {
      $("#pesan-salah").textContent = "";
      gembok.classList.add("terbuka");
      input.blur();
      setTimeout(() => {
        keScene("scene-lilin");
        Pemutar.musikKotak(LAGU_ULTAH, 0.42);
      }, 1200);
    } else {
      $("#pesan-salah").textContent = CONFIG.pesanSalah[salahKe % CONFIG.pesanSalah.length];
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

  const tiup = () => {
    if (sudahDitiup) return;
    sudahDitiup = true;
    if (streamMic) streamMic.getTracks().forEach((t) => t.stop());

    // padamkan lilin satu per satu
    document.querySelectorAll(".lilin").forEach((l, i) => {
      setTimeout(() => l.classList.add("mati"), i * 180);
    });
    setTimeout(() => {
      confetti(140);
      const j = $("#judul-lilin");
      j.textContent = `Happy Birthday, ${CONFIG.panggilan}! 🍓`;
      j.classList.add("ultah");
      $("#aksi-lilin").classList.add("tersembunyi");
    }, 700);
    setTimeout(() => $("#btn-ke-surat").classList.remove("tersembunyi"), 2600);
  };

  // tap lilin
  $("#lilin-wrap").addEventListener("click", tiup);

  // tiup lewat mic
  $("#btn-mic").addEventListener("click", async () => {
    try {
      streamMic = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast("Mic tidak bisa dipakai, tap lilinnya aja ya 🕯️");
      return;
    }
    $("#btn-mic").textContent = "tiup sekarang! 🌬️";
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    ctx.createMediaStreamSource(streamMic).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let kuatSejak = null;

    const cek = () => {
      if (sudahDitiup) return ctx.close();
      analyser.getByteTimeDomainData(data);
      let jumlah = 0;
      for (const v of data) jumlah += ((v - 128) / 128) ** 2;
      const volume = Math.sqrt(jumlah / data.length);

      // api bergoyang makin kencang saat ditiup
      document.querySelectorAll(".api").forEach((a) =>
        a.style.setProperty("--besar", Math.max(0.5, 1 - volume * 2).toFixed(2))
      );

      if (volume > 0.18) {
        kuatSejak = kuatSejak || performance.now();
        if (performance.now() - kuatSejak > 300) return tiup();
      } else {
        kuatSejak = null;
      }
      requestAnimationFrame(cek);
    };
    cek();
  });

  $("#btn-ke-surat").addEventListener("click", () => {
    keScene("scene-surat");
    Pemutar.lagu(CONFIG.surat.lagu, CONFIG.surat.mulai);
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
    if (e.target.id !== "btn-ke-cerita") percepat = true;
  });

  async function ketik(teks, elemen) {
    const kursor = document.createElement("span");
    kursor.className = "kursor-ketik";
    elemen.appendChild(kursor);
    for (const huruf of teks) {
      kursor.before(huruf);
      if (!percepat) {
        const jeda = ".,!?…".includes(huruf) ? 260 : 38;
        await tunggu(jeda);
      }
      $("#surat").scrollTop = $("#surat").scrollHeight;
    }
    kursor.remove();
  }

  async function ketikSurat() {
    const s = CONFIG.surat;
    const bagian = [s.pembuka, ...s.paragraf, s.penutup];
    for (let i = 0; i < bagian.length; i++) {
      await ketik(bagian[i] + (i < bagian.length - 1 ? "\n\n" : ""), isi);
      if (!percepat) await tunggu(400);
    }
    const ttd = document.createElement("span");
    ttd.className = "ttd";
    isi.appendChild(ttd);
    await ketik(s.tandaTangan, ttd);
    $("#surat-skip").classList.add("tersembunyi");
    $("#btn-ke-cerita").classList.remove("tersembunyi");
    $("#surat").scrollTop = $("#surat").scrollHeight;
  }

  $("#btn-ke-cerita").addEventListener("click", () => keScene("scene-cerita"));
}

// ---------- JALANKAN ----------
document.title = `Untuk ${CONFIG.panggilan} 🍓`;
buatDoodles();
initGembok();
initLilin();
initSurat();