// =====================================================
//  CERITA KITA — tahap 3 (tidak perlu diedit)
//  Foto per bab: otomatis dibagi dari 001..226, atau atur di config.js
//  contoh:  bab[0].foto = [1, 30]  → pakai 001.jpg sampai 030.jpg
// =====================================================
const Cerita = (() => {
  const stage = $("#stage");
  const kartu = $("#kartu-bab");
  const lirikEl = $("#lirik");
  let timers = [], raf = 0, lewati = false, pool = [], rentangAktif = [1, 1];

  const url = (n) => CONFIG.foto.folder + String(n).padStart(3, "0") + CONFIG.foto.format;
  const acakInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  const ulang = (fn, ms) => { fn(); timers.push(setInterval(fn, ms)); };
  const sekali = (fn, ms) => timers.push(setTimeout(fn, ms));

  // ---------- pembagian foto ke bab ----------
  function rentang(i) {
    const b = CONFIG.bab[i];
    if (b.foto) return b.foto;
    const bobot = [1, 2, 1.3, 1, 1, 1.7], total = bobot.reduce((a, c) => a + c, 0), N = CONFIG.foto.jumlah;
    let awal = 0;
    for (let k = 0; k < i; k++) awal += bobot[k];
    const dari = 1 + Math.floor((N * awal) / total);
    const sampai = Math.floor((N * (awal + bobot[i])) / total);
    return [dari, Math.max(dari, sampai)];
  }
  function ambil() {
    if (!pool.length) {
      for (let n = rentangAktif[0]; n <= rentangAktif[1]; n++) pool.push(n);
      pool.sort(() => Math.random() - 0.5);
    }
    return pool.pop();
  }

  // ---------- pembuat elemen foto ----------
  function foto(kelas, gaya = {}, hidup = 0) {
    const d = document.createElement("div");
    d.className = kelas;
    const img = new Image();
    img.src = url(ambil());
    img.onerror = () => d.remove();
    d.appendChild(img);
    Object.entries(gaya).forEach(([k, v]) => (k.startsWith("--") ? d.style.setProperty(k, v) : (d.style[k] = v)));
    stage.appendChild(d);
    while (stage.querySelectorAll(".pol,.gel,.bom").length > 16) stage.querySelector(".pol,.gel,.bom").remove();
    if (hidup) setTimeout(() => d.remove(), hidup);
    return d;
  }
  const pos = () => ({ left: acakInt(6, 78) + "%", top: acakInt(8, 58) + "%", "--rot": acakInt(-9, 9) + "deg" });

  // ---------- efek per suasana ----------
  const EFEK = {
    manis() { ulang(() => foto("pol muncul", pos()), 1300); },

    senang() {
      ulang(() => {
        const u = acakInt(90, 150);
        const g = foto("gel", { left: acakInt(4, 84) + "%", width: u + "px", height: u + "px", animationDuration: acakInt(8, 12) + "s" }, 12500);
        g.addEventListener("click", () => {
          g.classList.add("pop");
          const b = document.createElement("div");
          b.className = "besar";
          b.innerHTML = g.innerHTML;
          stage.appendChild(b);
          b.addEventListener("click", () => b.remove());
          setTimeout(() => b.remove(), 2800);
          setTimeout(() => g.remove(), 300);
        });
      }, 950);
    },

    jarak() {
      const j = CONFIG.jarak, A = [90, 70], C = [210, 30], B = [320, 190];
      stage.insertAdjacentHTML("beforeend", `
        <div class="peta"><svg viewBox="0 0 400 260">
          <path d="M${A} Q${C} ${B}" fill="none" stroke="#e5566f" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
          <circle cx="${A[0]}" cy="${A[1]}" r="9" fill="#e5566f"/><circle cx="${B[0]}" cy="${B[1]}" r="9" fill="#e5566f"/>
          <text x="${A[0]}" y="${A[1] - 16}" text-anchor="middle" class="kota">${j.kotaDia}</text>
          <text x="${B[0]}" y="${B[1] + 30}" text-anchor="middle" class="kota">${j.kotaKamu}</text>
          <g id="pesawat"><polygon points="-10,-9 14,0 -10,9 -5,0" fill="#fffaf8" stroke="#c63d57" stroke-width="2"/></g>
        </svg>
        <div class="km"><span id="km">0</span> km</div>
        <p class="peta-teks" id="peta-teks"></p></div>`);
      const t0 = performance.now(), pes = $("#pesawat"), km = $("#km");
      const bez = (t) => [0, 1].map((k) => (1 - t) ** 2 * A[k] + 2 * (1 - t) * t * C[k] + t ** 2 * B[k]);
      const loop = (now) => {
        const s = (now - t0) / 1000;
        const t = (1 - Math.cos(s * 0.55)) / 2, arah = Math.sin(s * 0.55) >= 0 ? 1 : -1;
        const [x, y] = bez(t), [x2, y2] = bez(Math.min(1, Math.max(0, t + 0.01 * arah)));
        pes.setAttribute("transform", `translate(${x} ${y}) rotate(${(Math.atan2(y2 - y, x2 - x) * 180) / Math.PI})`);
        km.textContent = Math.min(j.km, Math.round(j.km * Math.min(1, s / 9)));
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      sekali(() => ($("#peta-teks").textContent = j.tulisan), 9500);
      sekali(() => ($("#peta-teks").textContent = j.penutup), 17000);
      ulang(() => foto("pol perangko muncul", { left: (Math.random() < 0.5 ? acakInt(2, 14) : acakInt(78, 88)) + "%", top: acakInt(6, 60) + "%", "--rot": acakInt(-8, 8) + "deg" }), 2300);
    },

    badai(idx) {
      const deras = [70, 36, 10][idx] ?? 20;
      for (let i = 0; i < deras; i++) {
        const h = document.createElement("span");
        h.className = "hujan";
        h.style.left = Math.random() * 100 + "%";
        h.style.animationDuration = (idx === 0 ? 0.5 : 0.9) + Math.random() * 0.5 + "s";
        h.style.animationDelay = -Math.random() * 2 + "s";
        stage.appendChild(h);
      }
      if (idx === 0) ulang(() => foto("pol jatuh getar", { left: acakInt(4, 80) + "%", animationDuration: "3.6s" }, 3700), 650);
      else if (idx === 1) ulang(() => foto("pol jatuh", { left: acakInt(4, 80) + "%", animationDuration: "8s" }, 8100), 1900);
      else ulang(() => foto("pol redup", { left: "50%", top: "30%", "--rot": acakInt(-4, 4) + "deg" }, 6000), 6500);
    },

    baikan() {
      stage.insertAdjacentHTML("beforeend", '<div class="busur"></div>');
      ulang(() => foto("pol pop", pos()), 1100);
    },

    bahagia() {
      ulang(() => {
        for (let i = 0; i < 5; i++) {
          const sudut = Math.random() * Math.PI * 2, jarak = acakInt(30, 46);
          foto("bom", { "--dx": Math.cos(sudut) * jarak + "vw", "--dy": Math.sin(sudut) * jarak + "vh", "--rot": acakInt(-40, 40) + "deg" }, 3000);
        }
      }, 800);
      ulang(() => confetti(40), 1800);
    },
  };

  // ---------- alur ----------
  function bersih() {
    timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    timers = [];
    cancelAnimationFrame(raf);
    stage.classList.add("pudar");
    return tunggu(700).then(() => { stage.innerHTML = ""; stage.classList.remove("pudar"); lirikEl.innerHTML = ""; });
  }
  function suasana(mood) {
    document.body.classList.toggle("badai", mood === "badai");
    document.body.classList.toggle("pelangi", mood === "baikan");
  }
  function tampilLirik(baris) {
    lirikEl.innerHTML = (baris || []).map((b, i) => `<span style="animation-delay:${1.5 + i * 2.2}s">${b}</span>`).join("");
  }
  async function tungguSampai(p) {
    const t0 = Date.now(), lama = p.selesai > p.mulai ? p.selesai - p.mulai : 25;
    let jalan = false;
    while (!lewati) {
      await tunggu(250);
      const a = Pemutar.audio;
      if (!jalan && a.currentTime >= p.mulai - 1 && !a.paused) jalan = true;
      if (jalan && p.selesai > p.mulai && a.currentTime >= p.selesai) break;
      if (Date.now() - t0 > (lama + 8) * 1000) break; // pengaman bila file lagu bermasalah
      if (jalan === false && Date.now() - t0 > lama * 1000 && p.selesai <= p.mulai) break;
      if (p.selesai <= p.mulai && Date.now() - t0 > lama * 1000) break;
    }
    lewati = false;
  }
  async function kartuBab(i, b) {
    kartu.innerHTML = `<span class="tape"></span><p class="kecil">bab ${i + 1}</p><h2 class="judul">${b.judul}</h2><p class="tulisan-bab">${b.tulisan || ""}</p>`;
    kartu.classList.add("tampil");
    await Promise.race([tunggu(3800), new Promise((r) => { const c = setInterval(() => lewati && (clearInterval(c), r()), 200); })]);
    lewati = false;
    kartu.classList.remove("tampil");
    await tunggu(700);
  }

  async function mulai() {
    for (let i = 0; i < CONFIG.bab.length; i++) {
      const b = CONFIG.bab[i];
      rentangAktif = rentang(i);
      pool = [];
      suasana(b.mood);
      await kartuBab(i, b);
      for (let j = 0; j < b.potongan.length; j++) {
        const p = b.potongan[j];
        Pemutar.lagu(p.lagu, p.mulai);
        tampilLirik(p.lirik);
        EFEK[b.mood] && EFEK[b.mood](j);
        await tungguSampai(p);
        await bersih();
      }
    }
    suasana("");
    kartu.innerHTML = `<span class="tape"></span><h2 class="judul">itu cerita kita 🍓</h2><button class="btn" id="btn-lanjut-cerita">lanjut 🫙</button>`;
    kartu.classList.add("tampil");
    $("#btn-lanjut-cerita").addEventListener("click", () => {
      if ($("#scene-toples")) { kartu.classList.remove("tampil"); keScene("scene-toples"); }
      else toast("Toples, kuis, dan kado menyusul di tahap 4 🫙");
    });
  }

  $("#btn-lewati").addEventListener("click", () => (lewati = true));
  $("#btn-ke-cerita").addEventListener("click", mulai);
  return { mulai };
})();