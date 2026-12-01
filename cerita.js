// =====================================================
// CERITA KITA — TAHAP 3
// Foto per bab otomatis dibagi dari 001..226
// atau bisa diatur melalui config.js
// Contoh: bab[0].foto = [1, 30]
// =====================================================

const Cerita = (() => {

  const stage = $("#stage");
  const kartu = $("#kartu-bab");
  const lirikEl = $("#lirik");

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

  function foto(kelas, gaya = {}, hidup = 0) {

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

    // Foto kotak atau polaroid tetap bertumpuk.
    // Tidak ada lagi batas maksimal 16 foto.

    // Polaroid "jatuh" memang dibiarkan menumpuk di bawah layar.
    // Selain itu, kalau diberi umur (hidup), harus dihapus.
    if (hidup && !kelas.includes("jatuh")) {
      sekali(() => d.remove(), hidup);
    }

    return d;
  }

  // Posisi foto acak.

  const pos = () => ({
    left: acakInt(6, 78) + "%",
    top: acakInt(8, 58) + "%",
    "--rot": acakInt(-9, 9) + "deg"
  });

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

        foto(
          "pol muncul",
          pos()
        );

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

          g.classList.add("pop");

          const b = document.createElement("div");

          b.className = "besar";

          b.innerHTML = g.innerHTML;

          stage.appendChild(b);

          b.addEventListener("click", () => {
            b.remove();
          });

          setTimeout(() => {
            b.remove();
          }, 2800);

          setTimeout(() => {
            g.remove();
          }, 300);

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

      const loop = (now) => {

        const s = (now - t0) / 1000;

        const t =
          (1 - Math.cos(s * 0.55)) / 2;

        const arah =
          Math.sin(s * 0.55) >= 0 ? 1 : -1;

        const [x, y] = bez(t);

        const [x2, y2] = bez(

          Math.min(
            1,
            Math.max(0, t + 0.01 * arah)
          )

        );

        const rotasi =
          Math.atan2(y2 - y, x2 - x) *
          180 / Math.PI;

        pes.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${rotasi})`
        );

        // Animasi angka jarak perjalanan.

        km.textContent = Math.min(

          j.km,

          Math.round(
            j.km * Math.min(1, s / 9)
          )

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

        foto(

          "pol perangko muncul",

          {

            left: (
              Math.random() < 0.5
                ? acakInt(2, 14)
                : acakInt(78, 88)
            ) + "%",

            top:
              acakInt(6, 60) + "%",

            "--rot":
              acakInt(-8, 8) + "deg"

          }

        );

      }, 2300);
    },

    // =================================================
    // BAB 4 — BADAI
    // Foto berjatuhan, hujan, dan perubahan suasana.
    // =================================================

    badai(idx) {

      const deras =
        [70, 36, 10][idx] ?? 20;

      // Membuat partikel hujan.

      for (let i = 0; i < deras; i++) {

        const h =
          document.createElement("span");

        h.className = "hujan";

        h.style.left =
          Math.random() * 100 + "%";

        h.style.animationDuration =

          (idx === 0 ? 0.5 : idx === 1 ? 0.9 : 1.6) +

          Math.random() * 0.5 + "s";

        h.style.animationDelay =
          -Math.random() * 2 + "s";

        stage.appendChild(h);
      }

      // Bagian pertama: badai deras.

      if (idx === 0) {

        ulang(() => {

          foto(

            "pol jatuh getar",

            {
              left:
                acakInt(4, 80) + "%",

              animationDuration:
                "3.6s"
            },

            3700

          );

        }, 650);

      }

      // Bagian kedua: badai mulai mereda.

      else if (idx === 1) {

        ulang(() => {

          foto(

            "pol jatuh",

            {
              left:
                acakInt(4, 80) + "%",

              animationDuration:
                "8s"
            },

            8100

          );

        }, 1900);

      }

      // Bagian ketiga (Titik Nadir): hujan reda pelan-pelan,
      // langit menghangat, foto muncul satu per satu lalu pudar.

      else {

        // Warna perlahan kembali.
        sekali(() => document.body.classList.add("tenang"), 800);

        // Hujan menipis sampai hilang.
        sekali(() => stage.classList.add("reda"), 1500);

        // Cahaya kecil yang naik pelan.
        for (let i = 0; i < 9; i++) {

          const c = document.createElement("span");

          c.className = "cahaya-nadir";

          c.style.left = acakInt(6, 94) + "%";

          c.style.animationDuration = acakInt(9, 15) + "s";

          c.style.animationDelay = -Math.random() * 12 + "s";

          stage.appendChild(c);
        }

        // Satu foto pada satu waktu, bergantian.
        ulang(() => {

          foto(
            "pol nadir",
            { "--rot": acakInt(-4, 4) + "deg" },
            7200
          );

        }, 7000);

      }
    },

    // =================================================
    // BAB 5 — BAIKAN
    // Pelangi, bunga, sparkle, dan foto bahagia.
    // =================================================

    baikan() {

      hias(

        ["🌷", "🌈", "✨"],

        20

      );

      stage.insertAdjacentHTML(

        "beforeend",

        '<div class="busur"></div>'

      );

      ulang(() => {

        foto(

          "pol pop",

          pos()

        );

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

      let i = 0;

      ulang(() => {

        // Sudut spiral untuk menyebarkan foto.

        const angle =
          i++ * 2.39996;

        const radius =
          22 + Math.random() * 16;

        foto(

          "pol final-photo",

          {

            left:
              `${50 + Math.cos(angle) * radius}%`,

            top:
              `${44 + Math.sin(angle) * radius}%`,

            "--rot":
              acakInt(-18, 18) + "deg"

          }

        );

      }, 650);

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

  function bersih() {

    timers.forEach((t) => {

      clearInterval(t);

      clearTimeout(t);

    });

    timers = [];

    cancelAnimationFrame(raf);

    stage.classList.add("pudar");

    return tunggu(700).then(() => {

      stage.innerHTML = "";

      stage.classList.remove("pudar", "reda");

      lirikEl.innerHTML = "";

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
  // MENAMPILKAN LIRIK
  // =====================================================

  function tampilLirik(baris) {

    lirikEl.innerHTML =

      (baris || [])

        .map((b, i) =>

          `<span style="animation-delay:${1.5 + i * 2.2}s">

            ${b}

          </span>`

        )

        .join("");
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

        tampilLirik(p.lirik);

        // Menjalankan animasi sesuai suasana bab.

        EFEK[b.mood] && EFEK[b.mood](j);

        // Menunggu sampai potongan lagu selesai.

        await tungguSampai(p);

        // Membersihkan animasi sebelum melanjutkan.

        await bersih();

      }
    }

    // Mengembalikan background ke suasana normal.

    suasana("");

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