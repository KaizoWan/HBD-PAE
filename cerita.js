// =====================================================
// CERITA KITA — TAHAP 3
// Foto per bab otomatis dibagi dari 001..226
// atau bisa diatur melalui config.js
// Contoh: bab[0].foto = [1, 30]
// =====================================================

const Cerita = (() => {

  const stage = $("#stage");
  const kartu = $("#kartu-bab");

  let running = false;
  let timers = [];
  let raf = 0;
  let lewati = false;
  let pool = [];
  let rentangAktif = [1, 1];

  const url = (n) =>
    CONFIG.foto.folder +
    String(n).padStart(3, "0") +
    CONFIG.foto.format;

  const acakInt = (a, b) =>
    Math.floor(a + Math.random() * (b - a + 1));

  const ulang = (fn, ms) => {
    fn();
    timers.push(setInterval(fn, ms));
  };

  const sekali = (fn, ms) =>
    timers.push(setTimeout(fn, ms));

  // =====================================================
  // PEMBAGIAN FOTO KE SETIAP BAB
  // =====================================================

  function rentang(i) {

    const b = CONFIG.bab[i];

    if (b.foto) return b.foto;

    const bobot = [1, 2, 1.3, 1, 1, 1.7];

    const total = bobot.reduce((a, c) => a + c, 0);

    const N = CONFIG.foto.jumlah;

    let awal = 0;

    for (let k = 0; k < i; k++) {
      awal += bobot[k];
    }

    const dari =
      1 + Math.floor((N * awal) / total);

    const sampai =
      Math.floor(
        (N * (awal + bobot[i])) / total
      );

    return [
      dari,
      Math.max(dari, sampai)
    ];
  }

  function ambil() {

    if (!pool.length) {

      for (
        let n = rentangAktif[0];
        n <= rentangAktif[1];
        n++
      ) {
        pool.push(n);
      }

      pool.sort(() => Math.random() - 0.5);
    }

    return pool.pop();
  }

  // =====================================================
  // PEMBUAT ELEMEN FOTO
  // =====================================================

  let tampil = [];

  const rotasi = (d = 9) => ({ "--rot": acakInt(-d, d) + "deg" });

  const tumpang = (a, b) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

  function pergi(t) {
    tampil = tampil.filter((a) => a !== t);
    t.d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: "forwards" });
    setTimeout(() => t.d.remove(), 920);
  }

  // Mencari tempat paling kosong supaya foto saling menutupi sesedikit mungkin.
  function letakkan(d, o) {
    const W = stage.clientWidth, H = stage.clientHeight;
    const w = d.offsetWidth, h = d.offsetHeight;
    const sr = stage.getBoundingClientRect();

    const zx = o.zonaX || [0.03, 0.97];
    const x0 = zx[0] * W, x1 = Math.max(x0, zx[1] * W - w);
    const y0 = H * 0.05, y1 = Math.max(y0, H * 0.94 - h);

    const hindar = o.hindar
      ? [...stage.querySelectorAll(o.hindar)].map((e) => {
          const r = e.getBoundingClientRect();
          return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height };
        })
      : [];

    let terbaik = null, skor = Infinity;

    for (let i = 0; i < 40 && skor > 0; i++) {
      const c = { x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0), w, h };
      let s = 0;
      tampil.forEach((a) => (s += tumpang(c, a)));
      hindar.forEach((a) => (s += tumpang(c, a) * 3));
      if (s < skor) { skor = s; terbaik = c; }
    }

    d.style.left = (o.pusat ? terbaik.x + w / 2 : terbaik.x) + "px";
    d.style.top = (o.pusat ? terbaik.y + h / 2 : terbaik.y) + "px";

    const t = { d, ...terbaik };
    tampil.push(t);

    const maks = o.maks || Math.max(3, Math.min(13, Math.round((W * H * 0.34) / (w * h))));
    while (tampil.length > maks) pergi(tampil[0]);

    return t;
  }

  function foto(kelas, gaya = {}, hidup = 0, slot = null) {

    const d = document.createElement("div");

    d.className = kelas;

    const img = new Image();

    img.src = url(ambil());

    img.onerror = () => d.remove();

    d.appendChild(img);

    Object.entries(gaya).forEach(([k, v]) => {

      if (k.startsWith("--")) {
        d.style.setProperty(k, v);
      } else {
        d.style[k] = v;
      }

    });

    stage.appendChild(d);

    if (slot) {
      const t = letakkan(d, slot);
      sekali(() => pergi(t), hidup || slot.umur || 11000);
    } else if (hidup) {
      sekali(() => d.remove(), hidup);
    }

    return d;
  }

  // =====================================================
  // HIASAN DAN PARTIKEL
  // =====================================================

  function hias(icons, count) {

    for (let i = 0; i < count; i++) {

      const el = document.createElement("span");

      el.className = "scene-spark";

      el.textContent = acak(icons);

      el.style.left =
        acakInt(2, 96) + "%";

      el.style.top =
        acakInt(4, 94) + "%";

      el.style.animationDelay =
        -Math.random() * 5 + "s";

      stage.appendChild(el);
    }
  }

  // =====================================================
  // HUJAN (KANVAS)
  // Miring tertiup angin, tiga lapis kedalaman, ada riak
  // dan percikan di tanah. Intensitas berubah mulus
  // (tidak ada tetesan yang muncul/hilang serentak).
  // =====================================================

  let rafHujan = 0;
  let hujanHenti = null;

  function mulaiHujan(idx) {

    if (hujanHenti) hujanHenti();

    const cv = document.createElement("canvas");
    cv.className = "hujan-kanvas";
    stage.appendChild(cv);

    const ctx = cv.getContext("2d");
    let W = 0, H = 0;

    const ukur = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = stage.clientWidth;
      H = stage.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    ukur();
    window.addEventListener("resize", ukur);

    // awal/tujuan = intensitas (0..1), tau = kecepatan berubah (detik),
    // tunda = berapa detik intensitas ditahan sebelum menuju tujuan.
    const CFG = [
      { awal: 0,   tujuan: 1,   angin: .26, tau: 1.3, tunda: 0   },
      { awal: .9,  tujuan: .42, angin: .16, tau: 4.5, tunda: 0   },
      { awal: .38, tujuan: 0,   angin: .06, tau: 3.6, tunda: 1.5 },
    ];

    const cfg = CFG[idx] || CFG[1];
    const MAKS = W < 700 ? 170 : 340;

    const tetes = [];

    for (let i = 0; i < MAKS; i++) {

      const z = Math.random();

      tetes.push({
        z,
        kec: 520 + z * 800,
        pjg: 10 + z * 28,
        gy: 0,
        x: 0,
        y: 0,
        aktif: false
      });
    }

    const lahir = (d, acakY) => {
      d.x = Math.random() * (W + 240) - 120;
      d.gy = H * (0.78 + d.z * 0.18);
      d.y = acakY
        ? Math.random() * d.gy
        : -d.pjg - Math.random() * 80;
      d.aktif = true;
    };

    // Kalau mulai dari hujan yang sudah turun, isi layar dulu.
    for (let i = 0; i < MAKS; i++) {
      if (i / MAKS < cfg.awal) lahir(tetes[i], true);
    }

    const riak = [];
    const percik = [];

    const t0 = performance.now();
    let prev = t0;
    let inten = cfg.awal;

    const loop = (now) => {

      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const s = (now - t0) / 1000;

      // Intensitas berubah mulus menuju tujuan.
      const tujuan = s >= cfg.tunda ? cfg.tujuan : cfg.awal;
      inten += (tujuan - inten) * (1 - Math.exp(-dt / cfg.tau));
      if (cfg.tujuan === 0 && inten < 0.004) inten = 0;

      // Angin berhembus naik-turun pelan (tiupan).
      const angin = cfg.angin * (
        1 +
        0.35 * Math.sin(s * 0.5) +
        0.2 * Math.sin(s * 1.3 + 2)
      );

      ctx.clearRect(0, 0, W, H);

      // ---- gerak tetesan ----
      for (let i = 0; i < MAKS; i++) {

        const d = tetes[i];
        const boleh = i / MAKS < inten;

        if (!d.aktif) {
          if (boleh) lahir(d, false);
          continue;
        }

        d.y += d.kec * dt;
        d.x += d.kec * angin * dt;

        if (d.y >= d.gy) {

          if (d.z > 0.3 && riak.length < 60 && Math.random() < 0.2) {
            riak.push({
              x: d.x,
              y: d.gy,
              rmax: 5 + d.z * 16,
              umur: 0,
              lama: 0.45 + d.z * 0.35
            });
          }

          if (d.z > 0.7 && percik.length < 70 && Math.random() < 0.35) {
            for (let k = 0; k < 3; k++) {
              percik.push({
                x: d.x,
                y: d.gy,
                vx: (Math.random() - 0.5) * 90,
                vy: -(50 + Math.random() * 90),
                umur: 0,
                lama: 0.3 + Math.random() * 0.2
              });
            }
          }

          if (boleh) lahir(d, false);
          else d.aktif = false;
        }
      }

      // ---- gambar tetesan, tiga lapis ----
      ctx.lineCap = "round";

      const LAPIS = [
        [0.0, 0.4, 0.22, 0.8],
        [0.4, 0.75, 0.38, 1.1],
        [0.75, 1.01, 0.62, 1.7],
      ];

      const pudar = Math.min(1, 0.3 + inten * 0.9);

      for (const [a, b, alfa, lebar] of LAPIS) {

        ctx.beginPath();

        for (let i = 0; i < MAKS; i++) {

          const d = tetes[i];

          if (!d.aktif || d.z < a || d.z >= b) continue;

          ctx.moveTo(d.x - angin * d.pjg, d.y - d.pjg);
          ctx.lineTo(d.x, d.y);
        }

        ctx.strokeStyle = `rgba(238, 244, 255, ${alfa * pudar})`;
        ctx.lineWidth = lebar;
        ctx.stroke();
      }

      // ---- riak di tanah ----
      for (let i = riak.length - 1; i >= 0; i--) {

        const r = riak[i];
        r.umur += dt;

        const k = r.umur / r.lama;

        if (k >= 1) {
          riak.splice(i, 1);
          continue;
        }

        const rad = r.rmax * (1 - (1 - k) * (1 - k));

        ctx.beginPath();
        ctx.ellipse(r.x, r.y, rad, rad * 0.32, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          `rgba(238, 244, 255, ${0.45 * (1 - k) * (1 - k) * pudar})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // ---- percikan kecil ----
      ctx.fillStyle = "#eef4ff";

      for (let i = percik.length - 1; i >= 0; i--) {

        const p = percik[i];
        p.umur += dt;

        if (p.umur >= p.lama) {
          percik.splice(i, 1);
          continue;
        }

        p.vy += 520 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        ctx.globalAlpha = 0.55 * (1 - p.umur / p.lama) * pudar;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      rafHujan = requestAnimationFrame(loop);
    };

    rafHujan = requestAnimationFrame(loop);

    hujanHenti = () => {
      cancelAnimationFrame(rafHujan);
      window.removeEventListener("resize", ukur);
      hujanHenti = null;
    };
  }

  // =====================================================
  // BAB 4 BAGIAN 2 — JENDELA MALAM (Sesi Potret)
  // =====================================================

  function jendelaMalam() {

    const H = stage.clientHeight;

    stage.insertAdjacentHTML("beforeend", '<div class="kabut"></div>');

    // Lampu kota buram yang bernapas pelan.
    for (let i = 0; i < 14; i++) {

      const b = document.createElement("span");

      const u = acakInt(60, 150);

      b.className = "bokeh";
      b.style.left = acakInt(0, 94) + "%";
      b.style.top = acakInt(8, 88) + "%";
      b.style.width = u + "px";
      b.style.height = u + "px";
      b.style.animationDuration = acakInt(9, 16) + "s";
      b.style.animationDelay = -Math.random() * 14 + "s";

      stage.appendChild(b);
    }

    // Tetesan air meluncur di kaca: turun sedikit, berhenti, lalu turun lagi.
    for (let i = 0; i < 16; i++) {

      const t = document.createElement("span");

      t.className = "tetes-kaca";
      t.style.left = acakInt(3, 96) + "%";
      t.style.top = acakInt(4, 40) + "%";

      stage.appendChild(t);

      const jarak = H * (0.22 + Math.random() * 0.42);
      const a = 0.28 + Math.random() * 0.1;

      t.animate(
        [
          { translate: "0 0", opacity: 0, offset: 0 },
          { translate: "0 0", opacity: 0.9, offset: 0.08 },
          { translate: `0 ${jarak * a}px`, opacity: 0.9, offset: 0.3, easing: "ease-in-out" },
          { translate: `0 ${jarak * a}px`, opacity: 0.9, offset: 0.5, easing: "cubic-bezier(.5,0,.8,.6)" },
          { translate: `0 ${jarak}px`, opacity: 0.8, offset: 0.9 },
          { translate: `0 ${jarak}px`, opacity: 0, offset: 1 },
        ],
        {
          duration: acakInt(7000, 12000),
          delay: -Math.random() * 9000,
          iterations: Infinity,
          easing: "ease-in-out",
        }
      );
    }
  }

  // =====================================================
  // BAB 4 BAGIAN 3 — FAJAR DI BALIK BUKIT (Titik Nadir)
  // =====================================================

  function fajarBukit() {

    stage.insertAdjacentHTML(
      "beforeend",
      `
      <div class="fajar"></div>
      <div class="matahari"></div>
      <svg class="bukit" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <path class="bukit-1" d="M0 300 L0 150 C140 95 300 140 460 122 C640 100 820 70 1000 135 L1000 300 Z"/>
        <path class="bukit-2" d="M0 300 L0 215 C190 165 360 232 560 200 C760 168 890 212 1000 188 L1000 300 Z"/>
      </svg>
      `
    );
  }

  // =====================================================
  // BAB 5 — PELANGI BESAR (digambar sesuai ukuran layar)
  // =====================================================

  function pelangiBesar() {

    const W = stage.clientWidth;
    const H = stage.clientHeight;

    const NS = "http://www.w3.org/2000/svg";

    const rx = W * 0.47;
    const ry = Math.min(H * 0.62, Math.max(rx * 1.05, H * 0.34));
    const cx = W / 2;
    const cy = Math.min(H * 0.84, ry + H * 0.12);
    const bw = Math.max(9, Math.min(30, rx * 0.05));

    const warna = [
      "#ff8fa3", "#ffb084", "#ffe07a", "#a6e39a",
      "#86d0ee", "#9fabf0", "#cfa2ee"
    ];

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "pelangi-svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("aria-hidden", "true");

    const pita = document.createElementNS(NS, "g");
    pita.setAttribute("class", "pelangi-pita");
    svg.appendChild(pita);

    warna.forEach((c, k) => {

      const r1 = rx - k * bw - bw / 2;
      const r2 = ry - k * bw - bw / 2;

      const p = document.createElementNS(NS, "path");

      p.setAttribute("d", `M ${cx - r1} ${cy} A ${r1} ${r2} 0 0 1 ${cx + r1} ${cy}`);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", c);
      p.setAttribute("stroke-width", bw + 1);

      pita.appendChild(p);

      // Digambar pelan dari kiri ke kanan, pita demi pita.
      const len = p.getTotalLength();

      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;

      p.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        {
          duration: 2800,
          delay: 200 + k * 150,
          easing: "cubic-bezier(.45,.05,.25,1)",
          fill: "forwards",
        }
      );
    });

    // Awan di kedua kaki pelangi.
    const awan = (x, y, s) => {

      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "pelangi-awan");

      [[-1.2, 0.1, 0.8], [-0.4, -0.35, 1], [0.5, -0.2, 0.95], [1.3, 0.1, 0.75], [0, 0.25, 1.05]]
        .forEach(([dx, dy, r]) => {

          const o = document.createElementNS(NS, "circle");

          o.setAttribute("cx", x + dx * s);
          o.setAttribute("cy", y + dy * s);
          o.setAttribute("r", r * s * 0.85);

          g.appendChild(o);
        });

      svg.appendChild(g);
    };

    const s = Math.max(16, Math.min(40, rx * 0.075));
    const geser = bw * warna.length * 0.5;

    awan(cx - rx + geser, cy + s * 0.1, s);
    awan(cx + rx - geser, cy + s * 0.1, s);

    stage.appendChild(svg);

    // Zona tak terlihat sepanjang busur supaya foto tidak menutupi pelangi.
    for (let k = 0; k <= 8; k++) {

      const a = Math.PI * (k / 8);

      const z = document.createElement("div");

      z.className = "zona-pelangi";

      const rm = rx - (bw * warna.length) / 2;
      const rn = ry - (bw * warna.length) / 2;

      z.style.left = cx - Math.cos(a) * rm - 55 + "px";
      z.style.top = cy - Math.sin(a) * rn - 55 + "px";

      stage.appendChild(z);
    }
  }

  // =====================================================
  // EFEK ANIMASI SETIAP BAB
  // =====================================================

  const EFEK = {

    // =================================================
    // BAB 1 — AWAL KENAL
    // Polaroid, strawberry, dan bintang berkilau.
    // =================================================

    manis() {

      hias(
        ["✦", "🍓", "♡"],
        15
      );

      ulang(() => {

        foto("pol muncul", rotasi(), 0, {});

      }, 1300);
    },

    // =================================================
    // BAB 2 — JATUH CINTA
    // Gelembung foto, kupu-kupu, dan floating love.
    // =================================================

    senang() {

      hias(
        ["🦋", "💕", "✨"],
        18
      );

      ulang(() => {

        const u = acakInt(90, 150);

        const g = foto(

          "gel",

          {
            left:
              acakInt(4, 84) + "%",

            width:
              u + "px",

            height:
              u + "px",

            animationDuration:
              acakInt(8, 12) + "s"
          },

          12500
        );

        // Gelembung dapat ditekan untuk memperbesar foto.

        g.addEventListener("click", () => {

          // Bekukan posisi sekarang supaya tidak melompat ke bawah.
          const cs = getComputedStyle(g);
          g.style.transform = cs.transform;
          g.style.translate = cs.translate;
          g.style.animationDuration = ".5s";
          g.style.animationDelay = "0s";

          g.classList.add("pop");

          const b = document.createElement("div");

          b.className = "besar";

          b.innerHTML = g.innerHTML;

          stage.appendChild(b);

          const tutup = () => {

            if (b.classList.contains("keluar")) return;

            b.classList.add("keluar");

            setTimeout(() => b.remove(), 380);
          };

          b.addEventListener("click", tutup);

          setTimeout(tutup, 2800);

          setTimeout(() => {
            g.remove();
          }, 520);

        });

      }, 950);
    },

    // =================================================
    // BAB 3 — JARAK
    // Pesawat, peta perjalanan, awan, dan foto perangko.
    // =================================================

    jarak() {

      hias(
        ["✦", "☁️", "🤍"],
        12
      );

      const j = CONFIG.jarak;

      const A = [90, 70];
      const C = [210, 30];
      const B = [320, 190];

      stage.insertAdjacentHTML(
        "beforeend",
        `
        <div class="peta">

          <svg viewBox="0 0 400 260">

            <path
              d="M${A} Q${C} ${B}"
              fill="none"
              stroke="#e5566f"
              stroke-width="3"
              stroke-dasharray="3 9"
              stroke-linecap="round"
            />

            <circle
              cx="${A[0]}"
              cy="${A[1]}"
              r="9"
              fill="#e5566f"
            />

            <circle
              cx="${B[0]}"
              cy="${B[1]}"
              r="9"
              fill="#e5566f"
            />

            <text
              x="${A[0]}"
              y="${A[1] - 16}"
              text-anchor="middle"
              class="kota"
            >
              ${j.kotaDia}
            </text>

            <text
              x="${B[0]}"
              y="${B[1] + 30}"
              text-anchor="middle"
              class="kota"
            >
              ${j.kotaKamu}
            </text>

            <g id="pesawat">

              <polygon
                points="-10,-9 14,0 -10,9 -5,0"
                fill="#fffaf8"
                stroke="#c63d57"
                stroke-width="2"
              />

            </g>

          </svg>

          <div class="km">
            <span id="km">0</span> km
          </div>

          <p
            class="peta-teks"
            id="peta-teks"
          ></p>

        </div>
        `
      );

      const t0 = performance.now();

      const pes = $("#pesawat");

      const km = $("#km");

      // Kurva perjalanan pesawat.

      const bez = (t) =>
        [0, 1].map((k) =>

          (1 - t) ** 2 * A[k] +

          2 * (1 - t) * t * C[k] +

          t ** 2 * B[k]
        );

      // Sudut pesawat dihaluskan supaya berbalik arah dengan lengkung,
      // bukan terbalik 180 derajat mendadak.
      let sudut = null;
      let prevT = t0;

      const loop = (now) => {

        const s = (now - t0) / 1000;

        const dtp = Math.min(0.05, (now - prevT) / 1000);
        prevT = now;

        const t =
          (1 - Math.cos(s * 0.55)) / 2;

        const arah =
          Math.sin(s * 0.55) >= 0 ? 1 : -1;

        const [x, y] = bez(t);

        // Arah gerak = turunan kurva (selalu terdefinisi, juga di ujung).
        const dx =
          2 * (1 - t) * (C[0] - A[0]) + 2 * t * (B[0] - C[0]);
        const dy =
          2 * (1 - t) * (C[1] - A[1]) + 2 * t * (B[1] - C[1]);

        const tujuanSudut =
          Math.atan2(dy * arah, dx * arah) * 180 / Math.PI;

        if (sudut === null) sudut = tujuanSudut;

        let selisih = ((tujuanSudut - sudut + 540) % 360) - 180;

        sudut += selisih * (1 - Math.exp(-dtp * 5));

        const rotasi = sudut;

        pes.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${rotasi})`
        );

        // Animasi angka jarak perjalanan.

        const p = Math.min(1, s / 9);

        km.textContent = Math.round(
          j.km * (1 - Math.pow(1 - p, 3))
        );

        raf = requestAnimationFrame(loop);
      };

      raf = requestAnimationFrame(loop);

      sekali(() => {

        $("#peta-teks").textContent = j.tulisan;

      }, 9500);

      sekali(() => {

        $("#peta-teks").textContent = j.penutup;

      }, 17000);

      // Foto perangko tetap bertumpuk.

      ulang(() => {

        foto("pol perangko muncul", rotasi(8), 0, { zonaX: Math.random() < 0.5 ? [0.02, 0.24] : [0.76, 0.98], hindar: ".peta", maks: 6 });

      }, 2300);
    },

    // =================================================
    // BAB 4 — BADAI
    // Foto berjatuhan, hujan, dan perubahan suasana.
    // =================================================

    badai(idx) {

      // Hujan kanvas: intensitas berubah mulus.

      mulaiHujan(idx);

      Meriah.kata(stage, idx === 2 ? "nadir" : "badai");

      // ---------------------------------------------
      // BAGIAN 1 — Badai deras (The Cure)
      // Pohon, dahan, dan tali jemuran tempat foto nyangkut.
      // ---------------------------------------------

      if (idx === 0) {

        Meriah.alam(stage);

        ulang(() => {
          Meriah.jatuh(stage, foto("pol rintik getar", rotasi(10)), { vy0: 90, g: 300, maks: 430 });
        }, 1500);

      }

      // ---------------------------------------------
      // BAGIAN 2 — Sesi Potret
      // Beda total: tanpa pohon. Jendela berembun malam hari,
      // lampu kota buram (bokeh), tetesan meluncur di kaca,
      // foto melayang pelan tertiup angin.
      // ---------------------------------------------

      else if (idx === 1) {

        jendelaMalam();

        ulang(() => {
          Meriah.terbang(stage, foto("pol rintik", rotasi(8)), { mode: "angin" });
        }, 2600);

      }

      // ---------------------------------------------
      // BAGIAN 3 — Titik Nadir
      // Beda lagi: fajar. Matahari terbit pelan di balik bukit,
      // cahaya kecil naik, foto naik seperti lentera.
      // ---------------------------------------------

      else {

        // Warna perlahan kembali.
        sekali(() => document.body.classList.add("tenang"), 800);

        fajarBukit();

        // Cahaya kecil yang naik pelan.
        for (let i = 0; i < 9; i++) {

          const c = document.createElement("span");

          c.className = "cahaya-nadir";

          c.style.left = acakInt(6, 94) + "%";

          c.style.animationDuration = acakInt(9, 15) + "s";

          c.style.animationDelay = -Math.random() * 12 + "s";

          stage.appendChild(c);
        }

        ulang(() => {
          Meriah.terbang(stage, foto("pol lentera", rotasi(5)), { mode: "naik" });
        }, 3200);

      }
    },

    // =================================================
    // BAB 5 — BAIKAN
    // Pelangi, bunga, sparkle, dan foto bahagia.
    // =================================================

    baikan() {

      hias(

        ["🌷", "🌸", "✨"],

        18

      );

      pelangiBesar();

      ulang(() => {

        foto("pol pop", rotasi(), 0, { hindar: ".zona-pelangi" });

      }, 1100);
    },

    // =================================================
    // BAB 6 — SEKARANG & NANTI
    //
    // Animasi baru:
    // - Hati besar berdenyut
    // - Cahaya romantis
    // - Foto muncul secara bertahap
    // - Foto menyebar membentuk kolase
    // - Foto tidak dihapus selama bagian berlangsung
    // - Confetti strawberry dan love
    // =================================================

    bahagia() {

      stage.insertAdjacentHTML(

        "beforeend",

        `
        <div class="final-glow"></div>

        <div class="final-heart">

          💗

          <small>
            kita, sekarang & nanti
          </small>

        </div>
        `

      );

      ulang(() => {

        foto("pol final-photo", rotasi(18), 0, { pusat: true, hindar: ".final-heart", umur: 15000, maks: 12 });

      }, 1000);

      // Confetti muncul berkala.

      ulang(() => {

        confetti(24);

      }, 2600);

      // Hiasan tambahan di sekitar kolase.

      hias(

        ["💗", "✨", "🎀", "🍓", "🤍"],

        22

      );
    },

  };

  // =====================================================
  // MEMBERSIHKAN ANIMASI SEBELUM BERGANTI BAGIAN
  // =====================================================

  function bersih(pudarkanLagu = true) {

    timers.forEach((t) => {

      clearInterval(t);

      clearTimeout(t);

    });

    timers = [];

    // Lagu memudar pelan bersamaan dengan layar yang memudar.
    if (pudarkanLagu) Pemutar.berhentiHalus(1000);

    // Animasi (hujan, pesawat) tetap hidup selama layar memudar,
    // baru dihentikan setelah benar-benar tak terlihat.
    stage.classList.add("pudar");

    return tunggu(1100).then(() => {

      cancelAnimationFrame(raf);
      if (hujanHenti) hujanHenti();

      stage.innerHTML = "";

      tampil = [];

      Meriah.reset();

      stage.classList.remove("pudar", "reda");

    });
  }

  // =====================================================
  // PERUBAHAN SUASANA BACKGROUND
  // =====================================================

  function suasana(mood) {

    document.body.classList.remove("tenang");

    document.body.classList.toggle(

      "badai",

      mood === "badai"

    );

    document.body.classList.toggle(

      "pelangi",

      mood === "baikan"

    );
  }

  // =====================================================
  // MENUNGGU LAGU SAMPAI DETIK YANG DITENTUKAN
  // =====================================================

  async function tungguSampai(p) {

    lewati = false;

    const t0 = Date.now();

    const lama =

      p.selesai > p.mulai

        ? p.selesai - p.mulai

        : 25;

    let jalan = false;

    while (!lewati) {

      await tunggu(250);

      const a = Pemutar.audio;

      // Pastikan lagu sudah mulai diputar.

      if (

        !jalan &&

        a.currentTime >= p.mulai - 1 &&

        !a.paused

      ) {

        jalan = true;

      }

      // Berhenti ketika mencapai detik akhir.

      if (

        jalan &&

        p.selesai > p.mulai &&

        a.currentTime >= p.selesai

      ) {

        break;

      }

      // Pengaman jika file lagu bermasalah.

      if (

        Date.now() - t0 >

        (lama + 8) * 1000

      ) {

        break;

      }

      if (

        jalan === false &&

        Date.now() - t0 > lama * 1000 &&

        p.selesai <= p.mulai

      ) {

        break;

      }

      if (

        p.selesai <= p.mulai &&

        Date.now() - t0 > lama * 1000

      ) {

        break;

      }
    }

    lewati = false;
  }

  // =====================================================
  // KARTU PEMBUKA SETIAP BAB
  // =====================================================

  async function kartuBab(i, b) {

    lewati = false;

    kartu.innerHTML = `

      <span class="tape"></span>

      <p class="kecil">
        bab ${i + 1}
      </p>

      <h2 class="judul">
        ${b.judul}
      </h2>

      <p class="tulisan-bab">
        ${b.tulisan || ""}
      </p>

    `;

    kartu.classList.add("tampil");

    const deadline =
      Date.now() + 3800;

    while (

      !lewati &&

      Date.now() < deadline

    ) {

      await tunggu(100);

    }

    lewati = false;

    kartu.classList.remove("tampil");

    await tunggu(700);
  }

  // =====================================================
  // ALUR UTAMA CERITA
  // =====================================================

  async function mulai() {

    // Mencegah cerita berjalan dua kali.

    if (running) return;

    running = true;

    // Menjalankan seluruh bab secara berurutan.

    for (let i = 0; i < CONFIG.bab.length; i++) {

      const b = CONFIG.bab[i];

      rentangAktif = rentang(i);

      pool = [];

      suasana(b.mood);

      await kartuBab(i, b);

      // Menjalankan setiap potongan lagu.

      for (

        let j = 0;

        j < b.potongan.length;

        j++

      ) {

        const p = b.potongan[j];

        // Menggunakan satu pemutar lagu utama.

        Pemutar.lagu(

          p.lagu,

          p.mulai

        );

        // Background berganti untuk tiap bab / potongan lagu.

        if (window.Latar) Latar.set(b.mood, j);

        // Menjalankan animasi sesuai suasana bab.

        if (b.mood !== "badai") Meriah.kata(stage, b.mood);

        EFEK[b.mood] && EFEK[b.mood](j);

        // Menunggu sampai potongan lagu selesai.

        await tungguSampai(p);

        // Membersihkan animasi sebelum melanjutkan.

        // Potongan terakhir: lagu dibiarkan, nanti memudar saat pindah scene.
        await bersih(!(i === CONFIG.bab.length - 1 && j === b.potongan.length - 1));

      }
    }

    // Mengembalikan background ke suasana normal.

    suasana("");

    if (window.Latar) Latar.set("");

    // Kartu penutup cerita.

    kartu.innerHTML = `

      <span class="tape"></span>

      <h2 class="judul">
        itu cerita kita 🍓
      </h2>

      <button
        class="btn"
        id="btn-lanjut-cerita"
      >
        lanjut 🫙
      </button>

    `;

    kartu.classList.add("tampil");

    // Melanjutkan menuju toples alasan.

    $("#btn-lanjut-cerita").addEventListener(

      "click",

      () => {

        if ($("#scene-toples")) {

          kartu.classList.remove("tampil");

          keToples();

        } else {

          toast(
            "Toples, kuis, dan kado menyusul di tahap 4 🫙"
          );

        }

      }

    );
  }

  // =====================================================
  // TOMBOL LEWATI
  // =====================================================

  $("#btn-lewati").addEventListener(

    "click",

    () => {

      lewati = true;

    }

  );

  // =====================================================
  // MEMULAI CERITA SETELAH SURAT
  // =====================================================

  $("#btn-ke-cerita").addEventListener(

    "click",

    mulai

  );

  return {
    mulai
  };

})();