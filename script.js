
// =====================================================
// HBD-PAE — SCRIPT.JS
// AUDIO ENGINE & MICROPHONE FIX
// =====================================================

const $ = (s) => document.querySelector(s);

const acak = (arr) =>
  arr[Math.floor(Math.random() * arr.length)];

const tunggu = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const AudioCtx =
  window.AudioContext || window.webkitAudioContext;

let keluarMic = null;

// =====================================================
// PINDAH SCENE
// =====================================================

function keScene(id) {
  const tujuan = $("#" + id);
  const sebelumnya = $(".scene.active");

  if (!tujuan || sebelumnya === tujuan) return;

  const grupMainMain = [
    "scene-toples",
    "scene-kuis",
    "scene-game",
    "scene-kado"
  ];

  const musikTetap =
    grupMainMain.includes(sebelumnya?.id) &&
    grupMainMain.includes(id);

  if (sebelumnya?.id === "scene-lilin") {
    keluarMic?.();
  }

  // Musik toples, kuis, dan kado tetap menyambung.
  // Scene lain menghentikan musik sebelumnya.

  if (!musikTetap) {
    Pemutar.berhentiHalus(900);
  }

  document.querySelectorAll(".scene").forEach((s) => {
    s.classList.remove("active");
  });

  tujuan.classList.add("active");
}

// =====================================================
// TOAST
// =====================================================

let toastTimer;

function toast(teks) {
  const t = $("#toast");

  clearTimeout(toastTimer);

  t.textContent = teks;
  t.classList.add("tampil");

  toastTimer = setTimeout(() => {
    t.classList.remove("tampil");
  }, 3000);
}

// =====================================================
// HIASAN MELAYANG
// =====================================================

function buatDoodles() {
  const ikon = ["🍓", "🍓", "🤍", "💗", "🎀", "✿", "🎈", "🌸", "🦋", "✨"];
  const wadah = $("#doodles");
  const jumlah = window.innerWidth < 700 ? 16 : 30;

  wadah.innerHTML = "";

  for (let i = 0; i < jumlah; i++) {
    const d = document.createElement("span");

    d.className = "doodle";
    d.textContent = acak(ikon);

    d.style.left = Math.random() * 100 + "vw";

    d.style.fontSize =
      14 + Math.random() * 18 + "px";

    d.style.animationDuration =
      14 + Math.random() * 16 + "s";

    d.style.animationDelay =
      -Math.random() * 30 + "s";

    d.style.setProperty(
      "--rot",
      (Math.random() > 0.5 ? 1 : -1) * 200 + "deg"
    );

    wadah.appendChild(d);
  }
}

// =====================================================
// CONFETTI
// =====================================================

function confetti(jumlah = 120) {
  const wadah = $("#confetti");

  const warna = [
    "#e5566f",
    "#f9b8c8",
    "#fde0e7",
    "#7fbf7f",
    "#fff6e9"
  ];

  for (let i = 0; i < jumlah; i++) {
    const c = document.createElement("span");

    c.className = "cf";

    if (Math.random() < 0.2) {
      c.textContent = acak(["🍓", "💗", "🤍"]);

      c.style.fontSize =
        16 + Math.random() * 14 + "px";
    } else {
      c.style.width =
        6 + Math.random() * 6 + "px";

      c.style.height =
        10 + Math.random() * 8 + "px";

      c.style.background = acak(warna);

      c.style.borderRadius =
        Math.random() < 0.5 ? "50%" : "2px";
    }

    c.style.left = Math.random() * 100 + "vw";

    c.style.animationDuration =
      2.5 + Math.random() * 2.5 + "s";

    c.style.animationDelay =
      Math.random() * 0.8 + "s";

    c.style.setProperty(
      "--dx",
      Math.random() * 200 - 100 + "px"
    );

    c.style.setProperty(
      "--rot",
      Math.random() * 900 - 450 + "deg"
    );

    wadah.appendChild(c);

    setTimeout(() => c.remove(), 6000);
  }
}

// =====================================================
// FREKUENSI NADA
// =====================================================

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
  C6: 1046.5
};

// =====================================================
// HAPPY BIRTHDAY
// =====================================================

const LAGU_ULTAH = [
  ["G4", 0.75], ["G4", 0.25], ["A4", 1],
  ["G4", 1], ["C5", 1], ["B4", 2],

  ["G4", 0.75], ["G4", 0.25], ["A4", 1],
  ["G4", 1], ["D5", 1], ["C5", 2],

  ["G4", 0.75], ["G4", 0.25], ["G5", 1],
  ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],

  ["F5", 0.75], ["F5", 0.25], ["E5", 1],
  ["C5", 1], ["D5", 1], ["C5", 2], ["-", 2]
];

// =====================================================
// MUSIK GEMBOK
// =====================================================

const LAGU_GEMBOK = [
  ["E5", 1], ["G5", 1], ["C6", 1], ["G5", 1],
  ["A4", 1], ["C5", 1], ["E5", 1], ["C5", 1],
  ["F4", 1], ["A4", 1], ["C5", 1], ["A4", 1],
  ["G4", 1], ["B4", 1], ["D5", 1], ["B4", 1]
];

// =====================================================
// MUSIC BOX ENGINE
// =====================================================
// Menggunakan scheduler pendek.
// Tidak menjadwalkan seluruh lagu sekaligus.
// =====================================================

const MusikKotak = {
  ctx: null,
  master: null,

  timer: null,
  nodes: new Set(),

  aktif: false,
  paused: false,

  melody: [],
  duration: 0,

  origin: 0,
  position: 0,
  nextTime: 0,
  index: 0,

  init() {
    if (!AudioCtx) {
      throw new Error("AudioContext tidak tersedia");
    }

    if (this.ctx && this.ctx.state !== "closed") {
      return;
    }

    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;

    this.master.connect(this.ctx.destination);

    this.ctx.addEventListener("statechange", () => {
      if (Pemutar.mode === "kotak") {
        Pemutar.sinkronTombol();
      }
    });
  },

  // Membuat satu nada music box.

  ting(freq, waktu) {
    if (!freq || !this.ctx || !this.master) return;

    const ctx = this.ctx;

    [1, 2, 3].forEach((harmonik, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";

      osc.frequency.value = freq * harmonik;

      const volume = [1, 0.35, 0.12][i];

      gain.gain.setValueAtTime(0, waktu);

      gain.gain.linearRampToValueAtTime(
        volume,
        waktu + 0.01
      );

      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        waktu + 1.4
      );

      osc.connect(gain);
      gain.connect(this.master);

      const node = { osc, gain };

      this.nodes.add(node);

      osc.onended = () => {
        this.nodes.delete(node);

        try {
          osc.disconnect();
          gain.disconnect();
        } catch {}
      };

      osc.start(waktu);
      osc.stop(waktu + 1.5);
    });
  },

  // Menghentikan semua nada yang aktif
  // maupun yang belum sempat berbunyi.

  bersihkanNada() {
    for (const node of this.nodes) {
      try {
        node.osc.stop();
      } catch {}

      try {
        node.osc.disconnect();
        node.gain.disconnect();
      } catch {}
    }

    this.nodes.clear();
  },

  // Mengatur posisi pemutaran.

  aturPosisi(posisi = 0) {
    if (!this.duration || !this.melody.length) {
      return;
    }

    posisi =
      ((posisi % this.duration) + this.duration) %
      this.duration;

    this.position = posisi;

    this.origin =
      this.ctx.currentTime + 0.05 - posisi;

    this.index = this.melody.findIndex(
      (nada) => nada.start >= posisi
    );

    if (this.index === -1) {
      this.index = 0;
      this.origin += this.duration;
    }

    this.nextTime =
      this.origin + this.melody[this.index].start;
  },

  // Menjadwalkan nada hanya 120 ms ke depan.

  scheduler() {
    if (
      !this.aktif ||
      this.paused ||
      !this.ctx ||
      this.ctx.state !== "running"
    ) {
      return;
    }

    const now = this.ctx.currentTime;

    // Jika browser sempat lag atau tab tidak aktif,
    // jangan memainkan tumpukan nada yang terlewat.

    if (this.nextTime < now - 0.15) {
      const posisi =
        Math.max(0, now - this.origin) %
        this.duration;

      this.aturPosisi(posisi);
    }

    while (this.nextTime <= now + 0.12) {
      const nada = this.melody[this.index];

      if (nada.name !== "-") {
        this.ting(
          FREK[nada.name],
          Math.max(now + 0.005, this.nextTime)
        );
      }

      this.index++;

      if (this.index >= this.melody.length) {
        this.index = 0;
        this.origin += this.duration;
      }

      this.nextTime =
        this.origin + this.melody[this.index].start;
    }
  },

  mainkan(nada, tempo = 0.42) {
    this.stop();
    this.init();

    let total = 0;

    this.melody = nada.map(([name, ketuk]) => {
      const item = {
        name,
        start: total
      };

      total += ketuk * tempo;

      return item;
    });

    this.duration = total;

    if (!total || !this.melody.length) return;

    this.aktif = true;
    this.paused = false;

    this.master.gain.value = 0.16;

    this.aturPosisi(0);

    this.ctx.resume().catch(() => {});

    this.scheduler();

    this.timer = setInterval(() => {
      this.scheduler();
    }, 30);
  },

  jeda() {
    if (!this.aktif || this.paused) return;

    this.position =
      Math.max(
        0,
        this.ctx.currentTime - this.origin
      ) % this.duration;

    this.paused = true;

    clearInterval(this.timer);
    this.timer = null;

    this.bersihkanNada();
  },

  lanjut() {
    if (!this.aktif) return;

    this.ctx.resume().catch(() => {});

    if (!this.paused) return;

    this.paused = false;

    this.aturPosisi(this.position);

    clearInterval(this.timer);

    this.timer = setInterval(() => {
      this.scheduler();
    }, 30);

    this.scheduler();
  },

  stop() {
    this.aktif = false;
    this.paused = false;

    clearInterval(this.timer);

    this.timer = null;

    if (this.master) {
      this.master.gain.value = 0;
    }

    this.bersihkanNada();

    this.position = 0;
    this.index = 0;
  }
};

// =====================================================
// AUDIO ENGINE UTAMA
// =====================================================
// Semua musik harus melalui Pemutar.
// Hanya ada satu objek MP3 yang digunakan.
// =====================================================

const Pemutar = {
  audio: new Audio(),

  mode: null,
  request: 0,
  playRequest: 0,

  fadeTimer: null,

  events: null,

  onTime: [],

  siap: false,
  gagal: false,
  terblokir: false,
  inginMain: false,

  mulaiAktual: 0,
  laguAktif: null,

  micLock: false,
  kondisiMic: null,

  ulangAkhir: false,

  tampilkan(judul, artis) {
    $("#player-judul").textContent = judul;
    $("#player-artis").textContent = artis;

    $("#player").classList.add("tampil");
  },

  updateTombol(jalan) {
    $("#btn-play").textContent =
      jalan ? "⏸" : "▶";

    $("#btn-play").setAttribute(
      "aria-label",
      jalan ? "Pause musik" : "Putar musik"
    );

    $("#vinyl").classList.toggle(
      "muter",
      jalan
    );
  },

  sinkronTombol() {
    if (this.mode === "kotak") {
      this.updateTombol(
        MusikKotak.aktif &&
        !MusikKotak.paused &&
        MusikKotak.ctx?.state === "running"
      );

      return;
    }

    if (this.mode === "lagu") {
      this.updateTombol(
        this.siap &&
        !this.audio.paused &&
        !this.audio.ended &&
        !this.audio.muted
      );

      return;
    }

    this.updateTombol(false);
  },

  // Menghentikan seluruh sumber musik.

  berhenti() {
    this.antri++;
    this._henti();
  },

  // ---------------------------------------------------
  // Berhenti dengan suara memudar pelan (fade out).
  // Mengembalikan Promise yang selesai saat sudah senyap.
  // ---------------------------------------------------
  berhentiHalus(ms = 900) {
    const a = this.audio;

    const kotak = this.mode === "kotak" && MusikKotak.aktif && MusikKotak.master && MusikKotak.ctx;

    const lagu =
      this.mode === "lagu" &&
      !a.paused &&
      !a.muted &&
      !a.ended &&
      a.volume > 0;

    // Tidak ada suara yang perlu dipudarkan.
    if (!kotak && !lagu) {
      this._henti();
      return Promise.resolve();
    }

    return new Promise((selesai) => {
      this._penunggu.push(selesai);

      clearInterval(this.fadeTimer);

      const mulaiVol = lagu ? a.volume : 1;
      const t0 = performance.now();

      if (kotak) {
        try {
          const g = MusikKotak.master.gain;
          const now = MusikKotak.ctx.currentTime;
          g.cancelScheduledValues(now);
          g.setValueAtTime(g.value, now);
          g.linearRampToValueAtTime(0.0001, now + ms / 1000);
        } catch {}
      }

      this.fadeTimer = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);

        if (lagu) {
          a.volume = Math.max(0, mulaiVol * (1 - k) * (1 - k));
        }

        if (k >= 1) {
          this._henti();
        }
      }, 40);
    });
  },

  _penunggu: [],
  antri: 0,

  _henti() {
    this.request++;
    this.playRequest++;

    // Bangunkan semua yang menunggu fade selesai.
    const tunggu = this._penunggu;
    this._penunggu = [];
    setTimeout(() => tunggu.forEach((f) => f()), 0);

    this.mode = null;

    this.events?.abort();
    this.events = null;

    clearInterval(this.fadeTimer);
    this.fadeTimer = null;

    MusikKotak.stop();

    this.audio.muted = true;

    this.audio.pause();

    // Membatalkan proses loading audio lama.

    this.audio.removeAttribute("src");
    this.audio.load();

    this.audio.loop = false;

    this.siap = false;
    this.gagal = false;
    this.terblokir = false;
    this.inginMain = false;

    this.laguAktif = null;
    this.ulangAkhir = false;

    this.micLock = false;
    this.kondisiMic = null;

    this.updateTombol(false);
  },

  // Kompatibilitas dengan cerita.js.

  berhentiLagu() {
    this.berhenti();
  },

  // Memutar music box.

  musikKotak(nada, tempo) {
    this.berhenti();

    this.mode = "kotak";

    this.tampilkan("musik kotak", "🎶");

    try {
      MusikKotak.mainkan(nada, tempo);
      this.sinkronTombol();
    } catch (error) {
      console.error("Music box:", error);

      this.updateTombol(false);

      toast("Musik belum bisa diputar 🎵");
    }
  },

  // ===================================================
  // PEMUTAR MP3
  // ===================================================

  lagu(id, mulai = 0) {
    const a = this.audio;

    const adaSuara =
      (this.mode === "lagu" && !a.paused && !a.muted && !a.ended && a.volume > 0) ||
      (this.mode === "kotak" && MusikKotak.aktif);

    // Ada lagu lain yang sedang bunyi: pudarkan dulu, baru lagu baru mulai.
    if (adaSuara) {
      const giliran = ++this.antri;

      this.berhentiHalus(800).then(() => {
        if (giliran === this.antri) this._mulaiLagu(id, mulai);
      });

      return;
    }

    this.antri++;
    this._mulaiLagu(id, mulai);
  },

  _mulaiLagu(id, mulai = 0) {
    const data = CONFIG.lagu[id];

    this.berhenti();

    if (!data) {
      this.gagal = true;

      toast("Lagu tidak ditemukan: " + id);

      return;
    }

    const token = this.request;
    const a = this.audio;

    const controller = new AbortController();

    this.events = controller;

    this.mode = "lagu";
    this.laguAktif = id;

    this.mulaiAktual = Math.max(
      0,
      Number(mulai) || 0
    );

    this.siap = false;

    const sceneAktif = $(".scene.active")?.id;

    // Musik pada scene non-cerita boleh berulang
    // agar tidak tiba-tiba sunyi.

    this.ulangAkhir = [
      "scene-surat",
      "scene-toples",
      "scene-kuis",
      "scene-game",
      "scene-kado",
      "scene-credit"
    ].includes(sceneAktif);

    a.preload = "auto";

    a.loop = false;

    // Jangan keluarkan suara sebelum posisi lagu siap.

    a.muted = true;

    a.volume = 1;

    let metadataSiap = false;

    const valid = () =>
      token === this.request &&
      this.mode === "lagu";

    const dengar = (nama, fn) => {
      a.addEventListener(
        nama,
        (event) => {
          if (valid()) fn(event);
        },
        {
          signal: controller.signal
        }
      );
    };

    const errorLagu = (pesan) => {
      if (!valid() || this.gagal) return;

      this.gagal = true;
      this.inginMain = false;

      a.muted = true;
      a.pause();

      this.updateTombol(false);

      toast(pesan);

      console.error(
        "Audio error:",
        data.file,
        a.error
      );
    };

    const cekSiap = () => {
      if (
        !valid() ||
        !metadataSiap ||
        a.seeking ||
        this.gagal
      ) {
        return;
      }

      if (a.readyState < 2) return;

      this.siap = true;

      a.muted = false;

      this.sinkronTombol();
    };

    dengar("loadedmetadata", () => {
      metadataSiap = true;

      if (
        Number.isFinite(a.duration) &&
        this.mulaiAktual >= a.duration
      ) {
        errorLagu(
          "Detik awal melebihi durasi lagu 🎵"
        );

        return;
      }

      try {
        // Terapkan detik dari config.js.

        if (
          Math.abs(
            a.currentTime - this.mulaiAktual
          ) > 0.15
        ) {
          a.currentTime = this.mulaiAktual;
        }
      } catch (error) {
        console.error(error);

        errorLagu(
          "Posisi awal lagu tidak bisa dimuat 🎵"
        );

        return;
      }

      cekSiap();
    });

    dengar("seeked", cekSiap);

    dengar("loadeddata", cekSiap);

    dengar("canplay", cekSiap);

    dengar("playing", () => {
      this.terblokir = false;

      cekSiap();

      this.sinkronTombol();
    });

    dengar("play", () => {
      this.sinkronTombol();
    });

    dengar("pause", () => {
      this.sinkronTombol();
    });

    dengar("timeupdate", () => {
      if (!this.siap) return;

      this.onTime.forEach((fn) => {
        try {
          fn(a.currentTime);
        } catch (error) {
          console.error(error);
        }
      });
    });

    dengar("ended", () => {
      this.updateTombol(false);

      if (
        this.ulangAkhir &&
        this.inginMain &&
        !this.gagal
      ) {
        this.mainAudio();
      }
    });

    dengar("error", () => {
      errorLagu(
        "Lagu gagal dimuat: " + data.judul
      );
    });

    this.tampilkan(
      data.judul,
      data.artis
    );

    // Listener dipasang sebelum file dimuat.

    a.src = data.file;

    a.load();

    // Terapkan posisi awal sedini mungkin.

    try {
      a.currentTime = this.mulaiAktual;
    } catch {}

    this.mainAudio();
  },

  // ===================================================
  // PLAY MP3 DENGAN PENGAMAN REQUEST
  // ===================================================

  mainAudio() {
    if (
      this.mode !== "lagu" ||
      this.gagal ||
      this.micLock
    ) {
      return;
    }

    const token = this.request;

    const playToken = ++this.playRequest;

    const a = this.audio;

    this.inginMain = true;
    this.terblokir = false;

    if (a.ended) {
      this.siap = false;

      a.muted = true;

      try {
        a.currentTime = this.mulaiAktual;
      } catch {
        this.gagal = true;
        this.inginMain = false;

        return;
      }
    }

    const gagalPlay = (error) => {
      if (
        token !== this.request ||
        playToken !== this.playRequest
      ) {
        return;
      }

      if (error?.name === "AbortError") {
        return;
      }

      if (error?.name === "NotAllowedError") {
        this.terblokir = true;
        this.inginMain = false;

        toast("Tap ▶ untuk memutar musik 🎵");
      } else {
        this.gagal = true;
        this.inginMain = false;

        toast("Musik belum bisa diputar 🎵");
      }

      this.updateTombol(false);

      console.error("Play error:", error);
    };

    try {
      Promise.resolve(a.play())
        .then(() => {
          if (
            token !== this.request ||
            playToken !== this.playRequest ||
            this.mode !== "lagu"
          ) {
            return;
          }

          this.sinkronTombol();
        })
        .catch(gagalPlay);
    } catch (error) {
      gagalPlay(error);
    }
  },

  // ===================================================
  // PAUSE MP3
  // ===================================================

  pauseAudio() {
    this.playRequest++;

    this.inginMain = false;

    this.audio.pause();

    this.updateTombol(false);
  },

  // ===================================================
  // MINI PLAYER
  // ===================================================

  toggle() {
    if (this.micLock) {
      toast(
        "Musiknya istirahat dulu, tiup lilinnya yaa 🕯️"
      );

      return;
    }

    if (this.mode === "kotak") {
      if (
        MusikKotak.paused ||
        MusikKotak.ctx?.state !== "running"
      ) {
        MusikKotak.lanjut();
      } else {
        MusikKotak.jeda();
      }

      this.sinkronTombol();

      return;
    }

    if (this.mode === "lagu") {
      if (this.gagal && this.laguAktif) {
        this.lagu(
          this.laguAktif,
          this.mulaiAktual
        );

        return;
      }

      if (
        this.inginMain &&
        !this.audio.ended
      ) {
        this.pauseAudio();
      } else {
        this.mainAudio();
      }
    }
  },

  // ===================================================
  // JEDA OTOMATIS SAAT MICROPHONE AKTIF
  // ===================================================

  kunciMic() {
    if (this.micLock) return;

    this.kondisiMic = {
      request: this.request,
      mode: this.mode,

      jalan:
        this.mode === "kotak"
          ? MusikKotak.aktif &&
            !MusikKotak.paused
          : this.inginMain
    };

    this.micLock = true;

    if (this.mode === "kotak") {
      MusikKotak.jeda();
    }

    if (this.mode === "lagu") {
      this.pauseAudio();
    }

    this.updateTombol(false);
  },

  bukaMic(lanjutkan = true) {
    if (!this.micLock) return;

    const kondisi = this.kondisiMic;

    this.micLock = false;
    this.kondisiMic = null;

    if (
      !lanjutkan ||
      !kondisi ||
      !kondisi.jalan ||
      kondisi.request !== this.request ||
      kondisi.mode !== this.mode
    ) {
      this.sinkronTombol();

      return;
    }

    if (this.mode === "kotak") {
      MusikKotak.lanjut();
    } else if (this.mode === "lagu") {
      this.mainAudio();
    }

    this.sinkronTombol();
  }
};

$("#btn-play").addEventListener("click", () => {
  Pemutar.toggle();
});

// =====================================================
// SCENE 0 — GEMBOK
// =====================================================

function initGembok() {
  $("#petunjuk").textContent =
    CONFIG.petunjukPassword;

  const input = $("#input-pass");

  const gembok = $("#gembok");

  const form = $("#form-gembok");

  let salahKe = 0;
  let musikMulai = false;
  let membuka = false;

  const mulaiMusik = () => {
    if (
      membuka ||
      !$("#scene-gembok").classList.contains("active")
    ) {
      return;
    }

    if (!musikMulai) {
      musikMulai = true;

      Pemutar.musikKotak(
        LAGU_GEMBOK,
        0.38
      );

      return;
    }

    // Membantu browser yang memblokir AudioContext
    // ketika input hanya mendapatkan focus.

    if (
      Pemutar.mode === "kotak" &&
      MusikKotak.aktif &&
      !MusikKotak.paused &&
      MusikKotak.ctx?.state !== "running"
    ) {
      MusikKotak.lanjut();
    }
  };

  input.addEventListener("pointerdown", mulaiMusik);

  input.addEventListener("focus", mulaiMusik);

  input.addEventListener("keydown", mulaiMusik);

  input.addEventListener("input", () => {
    input.value =
      input.value.replace(/\D/g, "");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (membuka) return;

    if (input.value === CONFIG.password) {
      // Kunci submit supaya tidak dapat dipanggil ulang.

      membuka = true;

      input.disabled = true;

      form.querySelector("button").disabled = true;

      // Hentikan semua suara dari halaman gembok.

      Pemutar.berhenti();

      $("#pesan-salah").textContent = "";

      gembok.classList.add("terbuka");

      input.blur();

      // Membuka AudioContext dari interaksi pengguna.

      try {
        MusikKotak.init();

        MusikKotak.ctx.resume().catch(() => {});
      } catch {}

      setTimeout(() => {
        keScene("scene-lilin");

        Pemutar.musikKotak(
          LAGU_ULTAH,
          0.42
        );
      }, 1200);

      return;
    }

    mulaiMusik();

    const pesan = CONFIG.pesanSalah || [];

    $("#pesan-salah").textContent =
      pesan.length
        ? pesan[salahKe % pesan.length]
        : "Coba lagi yaa sayang 🤍";

    salahKe++;

    gembok.classList.remove("goyang");

    void gembok.offsetWidth;

    gembok.classList.add("goyang");

    input.value = "";
  });
}

// =====================================================
// SCENE 1 — TIUP LILIN
// =====================================================
// Tiupan pertama  : gagal
// Tiupan kedua    : gagal
// Tiupan ketiga   : seluruh lilin mati
// =====================================================

function initLilin() {
  let sudahDitiup = false;

  let hitung = 0;

  let streamMic = null;
  let ctxMic = null;
  let raf = 0;

  let micAktif = false;
  let micRequest = 0;

  let tiupTerakhir = -Infinity;

  const btnMic = $("#btn-mic");

  const status = $("#status-tiup");

  const wrap = $("#lilin-wrap");

  const apiLilin =
    document.querySelectorAll(".lilin .api");

  const sceneAktif = () =>
    $("#scene-lilin").classList.contains("active");

  // ===================================================
  // MATIKAN MICROPHONE
  // ===================================================

  function stopMic(lanjutMusik = true) {
    micRequest++;

    micAktif = false;

    cancelAnimationFrame(raf);

    raf = 0;

    if (streamMic) {
      streamMic.getTracks().forEach((track) => {
        track.onended = null;

        track.stop();
      });

      streamMic = null;
    }

    if (ctxMic) {
      if (ctxMic.state !== "closed") {
        ctxMic.close().catch(() => {});
      }

      ctxMic = null;
    }

    apiLilin.forEach((a) => {
      a.style.removeProperty("--besar");
    });

    if (!sudahDitiup) {
      btnMic.disabled = false;

      btnMic.textContent = "tiup lewat mic 🎤";
    }

    Pemutar.bukaMic(lanjutMusik);
  }

  keluarMic = () => stopMic(false);

  // ===================================================
  // HITUNG TIUPAN
  // ===================================================

  function tiup() {
    if (sudahDitiup || !sceneAktif()) return;

    const now = performance.now();

    // Mencegah satu tiupan atau tap
    // langsung dihitung beberapa kali.

    if (now - tiupTerakhir < 350) return;

    tiupTerakhir = now;

    hitung++;

    wrap.classList.remove("hembus");

    void wrap.offsetWidth;

    // Tiupan 1 dan 2: api rebah lalu bangkit lagi.
    // Tiupan 3 langsung memakai animasi padam.
    if (hitung < 3) wrap.classList.add("hembus");

    // Tiupan pertama.

    if (hitung === 1) {
      status.textContent =
        "ehh belum mati nihh 🤭 tiup lagiii (1/3)";

      return;
    }

    // Tiupan kedua.

    if (hitung === 2) {
      status.textContent =
        "dikit lagiii sayanggg 🥹💗 (2/3)";

      return;
    }

    // Tiupan ketiga.

    sudahDitiup = true;

    status.textContent =
      "YEAYYY BERHASIL!! 🥳🎂 (3/3)";

    stopMic(true);

    btnMic.disabled = true;

    $("#btn-tap-tiup").disabled = true;

    document.querySelectorAll(".lilin")
      .forEach((lilin, i) => {
        setTimeout(() => {
          lilin.classList.add("mati");
        }, i * 180);
      });

    setTimeout(() => {
      confetti(140);

      const judul = $("#judul-lilin");

      judul.textContent =
        `Happy Birthday, ${CONFIG.panggilan}! 🍓`;

      judul.classList.add("ultah");

      $("#aksi-lilin").classList.add(
        "tersembunyi"
      );
    }, 700);

    setTimeout(() => {
      $("#btn-ke-surat").classList.remove(
        "tersembunyi"
      );
    }, 2600);
  }

  // ===================================================
  // TIUP MANUAL
  // ===================================================

  wrap.addEventListener("click", tiup);

  $("#btn-tap-tiup").addEventListener(
    "click",
    tiup
  );

  // ===================================================
  // TIUP LEWAT MICROPHONE
  // ===================================================

  btnMic.addEventListener("click", async () => {
    if (sudahDitiup || !sceneAktif()) return;

    if (micAktif) {
      stopMic(true);

      status.textContent =
        `Mic dimatikan, bisa tiup manual yaa (${hitung}/3)`;

      return;
    }

    if (btnMic.disabled) return;

    if (
      !navigator.mediaDevices?.getUserMedia ||
      !AudioCtx
    ) {
      toast(
        "Mic memerlukan HTTPS atau localhost. Pakai tiup manual yaa 🕯️"
      );

      return;
    }

    const token = ++micRequest;

    const valid = () =>
      token === micRequest &&
      sceneAktif() &&
      !sudahDitiup;

    btnMic.disabled = true;

    btnMic.textContent =
      "menyiapkan mic... 🎤";

    status.textContent =
      "izinkan microphone dulu yaa 🤍";

    // Jeda musik agar suara speaker
    // tidak terdeteksi sebagai tiupan.

    Pemutar.kunciMic();

    try {
      // Buat AudioContext ketika tombol diklik.

      const context = new AudioCtx();

      ctxMic = context;

      const resumePromise = context.resume()
        .catch(() => {});

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 1
          }
        });

      // Jika pengguna pindah scene ketika izin mic
      // masih diproses, langsung lepaskan stream.

      if (!valid()) {
        stream.getTracks().forEach((t) => t.stop());

        if (context.state !== "closed") {
          context.close().catch(() => {});
        }

        return;
      }

      streamMic = stream;

      await Promise.race([
        resumePromise,
        tunggu(1200)
      ]);

      if (!valid()) return;

      if (context.state !== "running") {
        throw new Error(
          "Microphone AudioContext belum aktif"
        );
      }

      const analyser =
        context.createAnalyser();

      analyser.fftSize = 1024;

      const sumber =
        context.createMediaStreamSource(stream);

      sumber.connect(analyser);

      // Tidak disambungkan ke speaker.
      // Mencegah feedback suara microphone.

      const data =
        new Float32Array(analyser.fftSize);

      micAktif = true;

      btnMic.disabled = false;

      btnMic.textContent = "matikan mic 🎤";

      status.textContent =
        "bentar, mic lagi siap-siap 🤍";

      stream.getAudioTracks().forEach((track) => {
        track.onended = () => {
          if (!valid()) return;

          stopMic(true);

          toast("Mic terputus, coba lagi yaa 🎤");
        };
      });

      // =================================================
      // KALIBRASI SENSITIVITAS MICROPHONE
      // =================================================

      const mulaiKalibrasi = performance.now();

      const sampel = [];

      let kalibrasiSelesai = false;

      let noiseFloor = 0.002;

      let kuatSejak = null;
      let tenangSejak = null;

      let armed = true;

      let ambangTiup = 0.007;
      let ambangLepas = 0.004;

      function bacaVolume() {
        analyser.getFloatTimeDomainData(data);

        let mean = 0;

        for (const nilai of data) {
          mean += nilai;
        }

        mean /= data.length;

        let jumlah = 0;

        for (const nilai of data) {
          jumlah += (nilai - mean) ** 2;
        }

        return Math.sqrt(jumlah / data.length);
      }

      // =================================================
      // LOOP DETEKSI TIUPAN
      // =================================================

      function cek() {
        if (!valid() || !micAktif) return;

        const now = performance.now();

        const volume = bacaVolume();

        // Mengukur suara lingkungan selama 400 ms.

        if (!kalibrasiSelesai) {
          sampel.push(volume);

          if (now - mulaiKalibrasi < 400) {
            raf = requestAnimationFrame(cek);

            return;
          }

          sampel.sort((a, b) => a - b);

          noiseFloor =
            sampel[
              Math.floor(sampel.length * 0.4)
            ] || 0.002;

          kalibrasiSelesai = true;

          status.textContent =
            `tiup pelan ajaa sayang 🌬️ (${hitung}/3)`;
        }

        // Ambang mengikuti suara lingkungan.

        ambangTiup = Math.max(
          0.007,
          noiseFloor * 1.65,
          noiseFloor + 0.004
        );

        ambangLepas = Math.max(
          0.003,
          noiseFloor * 1.2,
          ambangTiup * 0.65
        );

        // Api mengecil ketika mendeteksi suara tiupan.

        apiLilin.forEach((a) => {
          a.style.setProperty(
            "--besar",
            Math.max(
              0.35,
              1 - volume * 8
            ).toFixed(2)
          );
        });

        if (volume >= ambangTiup) {
          tenangSejak = null;

          if (kuatSejak === null) {
            kuatSejak = now;
          }

          // Tiupan ringan sekitar 45 ms
          // sudah dapat dihitung.

          if (
            armed &&
            now - kuatSejak >= 45 &&
            now - tiupTerakhir >= 350
          ) {
            armed = false;

            tiup();

            if (sudahDitiup) return;
          }
        } else {
          kuatSejak = null;

          if (volume <= ambangLepas) {
            if (tenangSejak === null) {
              tenangSejak = now;
            }

            // Kalibrasi perlahan mengikuti
            // perubahan suara di sekitar pengguna.

            noiseFloor =
              noiseFloor * 0.995 +
              volume * 0.005;

            // Harus berhenti meniup sebentar
            // sebelum tiupan berikutnya dihitung.

            if (now - tenangSejak >= 150) {
              armed = true;
            }
          } else {
            tenangSejak = null;
          }
        }

        raf = requestAnimationFrame(cek);
      }

      cek();

    } catch (error) {
      if (!valid()) return;

      console.error(
        "Microphone error:",
        error
      );

      stopMic(true);

      status.textContent =
        `tiup manual juga boleh kok 🤍 (${hitung}/3)`;

      toast(
        "Mic tidak bisa digunakan, tap lilinnya aja yaa 🕯️"
      );
    }
  });

  // ===================================================
  // LANJUT KE SURAT
  // ===================================================

  $("#btn-ke-surat").addEventListener("click", () => {
    if (!sceneAktif() || !sudahDitiup) return;

    stopMic(false);

    keScene("scene-surat");

    Pemutar.lagu(
      CONFIG.surat.lagu,
      CONFIG.surat.mulai
    );
  });
}

// =====================================================
// SCENE 2 — SURAT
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

    await tunggu(950);
    amplop.classList.add("keluar");

    await tunggu(1100);

    // Surat tumbuh dari posisi kertas di dalam amplop (tanpa lompatan).
    const sr = $("#surat");
    const kr = $(".amplop-kertas").getBoundingClientRect();

    sr.classList.remove("tersembunyi");

    const r = sr.getBoundingClientRect();

    const dx = kr.left + kr.width / 2 - (r.left + r.width / 2);
    const dy = kr.top + kr.height / 2 - (r.top + r.height / 2);

    sr.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${kr.width / r.width}, ${kr.height / r.height}) rotate(-1.2deg)`,
          opacity: 0,
        },
        { opacity: 1, offset: 0.15 },
        { transform: "translate(0, 0) scale(1, 1) rotate(-0.8deg)", opacity: 1 },
      ],
      { duration: 1100, easing: "cubic-bezier(.22,.9,.3,1)", fill: "backwards" }
    );

    amplop.classList.add("turun");

    setTimeout(() => amplop.classList.add("tersembunyi"), 850);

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

    for (const huruf of String(teks ?? "")) {
      kursor.before(huruf);

      if (!percepat) {
        const jeda =
          ".,!?…".includes(huruf)
            ? 260
            : 38;

        await tunggu(jeda);
      }

      $("#surat").scrollTop =
        $("#surat").scrollHeight;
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

    await ketik(
      s.tandaTangan,
      ttd
    );

    $("#surat-skip").classList.add(
      "tersembunyi"
    );

    $("#btn-ke-cerita").classList.remove(
      "tersembunyi"
    );

    $("#surat").scrollTop =
      $("#surat").scrollHeight;
  }

  $("#btn-ke-cerita").addEventListener("click", () => {
    if (
      !$("#scene-surat").classList.contains("active")
    ) {
      return;
    }

    keScene("scene-cerita");
  });
}

// =====================================================
// PEMBERSIHAN RESOURCE SAAT MENUTUP HALAMAN
// =====================================================

window.addEventListener("pagehide", () => {
  keluarMic?.();

  Pemutar.berhenti();
});

// =====================================================
// JALANKAN WEBSITE
// =====================================================

document.title =
  `Untuk ${CONFIG.panggilan} 🍓`;

buatDoodles();

initGembok();

initLilin();

initSurat();

// =====================================================
// END OF SCRIPT
// =====================================================
