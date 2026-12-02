// =====================================================
// MERIAH — pohon & foto nyangkut, kata melayang, minigame
// =====================================================
const Meriah = (() => {
  const R = (a, b) => a + Math.random() * (b - a);

  let loop = 0, last = 0, jatuhan = [], segs = [], ids = [];
  const UK = { W: 0, H: 0 };

  function reset() {
    cancelAnimationFrame(loop);
    loop = 0;
    jatuhan = [];
    segs = [];
    ids.forEach(clearInterval);
    ids = [];
  }

  // ---------- pohon, dahan, dan tali jemuran ----------
  function alam(stage) {
    const W = (UK.W = stage.clientWidth);
    const H = (UK.H = stage.clientHeight);
    const tb = Math.max(4, W * 0.011);
    let g = "";

    const garis = (x1, y1, x2, y2, t) =>
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${t}"/>`;

    for (const sisi of [1, -1]) {
      const bx = sisi === 1 ? W * 0.03 : W * 0.97;
      g += `<path d="M${bx} ${H} Q${bx + sisi * 8} ${H * 0.6} ${bx} ${H * 0.16}" stroke-width="${tb * 2.4}"/>`;

      const dahan = sisi === 1 ? [[0.3, 0.3], [0.62, 0.27]] : [[0.38, 0.3], [0.7, 0.27]];

      for (const [yf, lf] of dahan) {
        const y1 = H * yf;
        const x2 = bx + sisi * W * lf;
        const y2 = y1 - H * 0.05;
        g += garis(bx, y1, x2, y2, tb);
        g += garis(bx + sisi * W * lf * 0.55, y1 - H * 0.0275, bx + sisi * W * lf * 0.78, y1 - H * 0.09, tb * 0.55);
        segs.push({ x1: bx, y1, x2, y2, p: 0.55, isi: [] });
      }
    }

    // tali jemuran di antara dua pohon
    const xl = W * 0.03, xr = W * 0.97, N = 8;
    let d = "";
    let prev = null;
    for (let i = 0; i <= N; i++) {
      const x = xl + ((xr - xl) * i) / N;
      const y = H * 0.5 + Math.sin((Math.PI * i) / N) * H * 0.035;
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      if (prev) segs.push({ x1: prev[0], y1: prev[1], x2: x, y2: y, p: 0.4, isi: [] });
      prev = [x, y];
    }
    g += `<path d="${d}" stroke-width="${Math.max(1.5, tb * 0.3)}" stroke-dasharray="none"/>`;

    stage.insertAdjacentHTML(
      "beforeend",
      `<svg class="pemandangan" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
        `<g stroke="#3a3236" stroke-linecap="round" fill="none">${g}</g></svg>`
    );
  }

  // ---------- foto jatuh: ada yang nyangkut, ada yang bablas ----------
  function pose(p, px, py, deg) {
    p.d.style.transform =
      `translate(${(px - p.w / 2).toFixed(1)}px,${py.toFixed(1)}px) rotate(${deg.toFixed(2)}deg)`;
  }

  function lepaskan(p) {
    if (p.s) {
      p.s.isi = p.s.isi.filter((q) => q !== p);
      p.s = null;
    }
  }

  function buang(p) {
    lepaskan(p);
    p.d.remove();
    const k = jatuhan.indexOf(p);
    if (k >= 0) jatuhan.splice(k, 1);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    for (const p of jatuhan.slice()) {
      if (!p.d.isConnected) { buang(p); continue; }

      p.t += dt;

      if (p.mode === "angin") {
        p.x += p.vx * dt;
        pose(p, p.x, p.y0 + Math.sin(p.fase + p.t * p.f) * p.ay, p.rot + Math.sin(p.fase * 2 + p.t * p.f * 1.6) * 16);
        if (p.dir > 0 ? p.x > UK.W + p.w : p.x < -p.w) buang(p);
        continue;
      }

      if (p.mode === "naik") {
        p.y -= p.vy * dt;
        pose(p, p.x + Math.sin(p.fase + p.t * p.f) * p.amp, p.y, Math.sin(p.fase + p.t * p.f * 1.3) * 5);
        if (p.y < -p.h - 20) buang(p);
        continue;
      }

      if (p.mode === "gantung") {
        const th =
          p.th * Math.exp(-p.t / 1.7) * Math.cos(p.t * 3.1) +
          2.4 * Math.sin(p.fase + p.t * 1.3);
        pose(p, p.px, p.py - p.h * 0.22, th);

        if (p.t > p.tahan) {
          lepaskan(p);
          p.mode = "jatuh";
          p.x = p.px;
          p.y = p.py - p.h * 0.22;
          p.vy = 25;
          p.rot = th;
          p.t = 0;
          p.fase = R(0, 6.3);
        }
        continue;
      }

      p.vy = Math.min(p.maks, p.vy + p.g * dt);

      const y0 = p.y + p.h * 0.22;
      p.y += p.vy * dt;

      const ramp = Math.min(1, p.t / 1.2);
      const px = p.x + Math.sin(p.fase + p.t * p.f * 2) * p.amp * ramp;
      const y1 = p.y + p.h * 0.22;

      for (const s of segs) {
        if (p.lewat.has(s)) continue;
        if (px < Math.min(s.x1, s.x2) || px > Math.max(s.x1, s.x2)) continue;

        const yy = s.y1 + (s.y2 - s.y1) * ((px - s.x1) / (s.x2 - s.x1));

        if (y0 < yy && y1 >= yy) {
          p.lewat.add(s);

          if (
            Math.random() < s.p &&
            s.isi.length < 3 &&
            s.isi.every((q) => Math.abs(q.px - px) > p.w * 0.7)
          ) {
            p.mode = "gantung";
            p.px = px;
            p.py = yy;
            p.s = s;
            s.isi.push(p);
            p.th = (Math.random() < 0.5 ? -1 : 1) * R(16, 28);
            p.tahan = R(4.5, 8);
            p.t = 0;
            break;
          }
        }
      }

      if (p.mode === "gantung") continue;

      pose(p, px, p.y, p.rot + Math.cos(p.fase + p.t * p.f * 2) * 7 * ramp);

      if (p.y > UK.H + 20) buang(p);
    }

    loop = jatuhan.length ? requestAnimationFrame(tick) : 0;
  }

  function jatuh(stage, d, o) {
    if (jatuhan.length >= 6) { d.remove(); return; }

    UK.W = stage.clientWidth;
    UK.H = stage.clientHeight;

    const w = d.offsetWidth, h = d.offsetHeight;

    const p = {
      d, w, h,
      x: R(0.05 * UK.W + w / 2, 0.95 * UK.W - w / 2),
      y: -h,
      vy: o.vy0, g: o.g, maks: o.maks,
      rot: R(-10, 10), fase: R(0, 6.3), f: R(0.5, 1), amp: R(8, 28),
      t: 0, mode: "jatuh", lewat: new Set(), s: null,
    };

    jatuhan.push(p);
    pose(p, p.x, p.y, p.rot);

    if (!loop) {
      last = performance.now();
      loop = requestAnimationFrame(tick);
    }
  }

  // ---------- foto tertiup angin (mode "angin") / naik seperti lentera (mode "naik") ----------
  let lane = 0;

  function terbang(stage, d, o) {
    if (jatuhan.length >= 8) { d.remove(); return; }

    UK.W = stage.clientWidth;
    UK.H = stage.clientHeight;

    const w = d.offsetWidth, h = d.offsetHeight;
    const p = { d, w, h, t: 0, mode: o.mode, fase: R(0, 6.3), f: R(0.6, 1), rot: R(-8, 8), s: null, lewat: new Set() };

    if (o.mode === "angin") {
      p.dir = Math.random() < 0.75 ? 1 : -1;
      p.x = p.dir > 0 ? -w : UK.W + w;
      p.y0 = R(0.1, 0.65) * UK.H;
      p.vx = R(120, 190) * p.dir;
      p.ay = R(30, 80);
      pose(p, p.x, p.y0, 0);
    } else {
      lane = (lane + 1) % 4;
      p.x = UK.W * (0.14 + 0.24 * lane) + R(-14, 14);
      p.y = UK.H + h * 0.2;
      p.vy = R(38, 55);
      p.amp = R(10, 24);
      pose(p, p.x, p.y, 0);
    }

    jatuhan.push(p);

    if (!loop) {
      last = performance.now();
      loop = requestAnimationFrame(tick);
    }
  }

  function daun(stage) {
    const e = document.createElement("span");
    e.textContent = ["🍃", "🍂", "🍁"][Math.floor(Math.random() * 3)];
    e.style.cssText = `position:absolute;left:-30px;top:${R(5, 85)}%;font-size:${R(16, 26)}px;pointer-events:none;z-index:1`;
    stage.appendChild(e);
    const W = stage.clientWidth, dy = R(-60, 80);
    e.animate(
      [
        { transform: "translate(0,0) rotate(0deg)" },
        { transform: `translate(${W * 0.5}px,${dy * 0.2 - 40}px) rotate(300deg)`, offset: 0.5 },
        { transform: `translate(${W + 60}px,${dy}px) rotate(720deg)` },
      ],
      { duration: R(4500, 7000), easing: "ease-in-out" }
    ).onfinish = () => e.remove();
  }

  // ---------- kata-kata manis melayang (pengisi ruang kosong) ----------
  const KATA = {
    manis:  ["sayang", "hehe", "kamu 🍓", "pertama kali…", "deg-degan 🥹"],
    senang: ["suka kamu", "💕", "salting 🙈", "kamu lucu", "hihi"],
    jarak:  ["kangen", "821 km", "tetap kamu 🤍", "sampai ketemu", "jauh tapi dekat"],
    badai:  ["pelan-pelan aja", "aku di sini", "kita bisa lewati", "tarik napas dulu"],
    baikan: ["maaf yaa", "sayang lagi 💗", "peluk jauh 🤗", "terima kasih", "yeay!"],
    bahagia:["selamanya?", "kamu & aku", "pasti ketemu", "i love you 💗", "bareng terus"],
  };

  function kata(stage, mood) {
    const luar = typeof KATA_MELAYANG !== "undefined" ? KATA_MELAYANG[mood] : null;
    const arr = luar && luar.length ? luar : KATA[mood] || KATA.manis;

    const buat = () => {
      if (!stage.isConnected) return;
      const e = document.createElement("span");
      e.className = "kata-naik k-" + mood;
      e.textContent = arr[Math.floor(Math.random() * arr.length)];
      e.style.fontSize = R(20, 30) + "px";
      e.style.animationDuration = R(10, 15) + "s";
      e.style.visibility = "hidden";
      stage.appendChild(e);
      // Posisi dihitung setelah ukuran teks diketahui, supaya tidak terpotong di tepi layar.
      const SW = stage.clientWidth;
      const maks = Math.max(12, SW - e.offsetWidth - 28);
      let kiri = R(14, maks);

      // Bab 3 & 6 punya tulisan tetap di tengah layar (peta / hati besar):
      // kata melayang dipindah ke sisi kiri atau kanan supaya tidak tindih-tindihan.
      if ((mood === "jarak" || mood === "bahagia") && SW >= 700) {
        const w = e.offsetWidth;
        kiri = Math.random() < 0.5
          ? R(14, Math.max(14, SW * 0.3 - w))
          : R(Math.min(maks, SW * 0.7), maks);
      }

      e.style.left = kiri + "px";
      e.style.visibility = "";
      setTimeout(() => e.remove(), 15500);
    };

    buat();
    ids.push(setInterval(buat, 2300));
  }

  // ---------- MINIGAME: tangkap stroberi ----------
  function initGame() {
    const area = $("#game-area"), kr = $("#game-keranjang"), skor = $("#game-skor");
    const info = $("#game-info"), bm = $("#btn-game-mulai"), bl = $("#btn-game-lanjut");

    const TARGET = 15, WAKTU = 40, LEBAR = 60;
    let jalan = false, raf = 0, item = [], poin = 0, sisa = WAKTU, spawn = 0, prev = 0;
    let x = 0, tujuan = 0;           // x = posisi keranjang sekarang, tujuan = yang diinginkan jari/mouse

    const taruh = () => {
      kr.style.transform = `translateX(${(x - LEBAR / 2).toFixed(1)}px)`;
    };

    function geser(cx) {
      const r = area.getBoundingClientRect();
      const skala = r.width ? area.clientWidth / r.width : 1;
      tujuan = Math.max(30, Math.min(area.clientWidth - 30, (cx - r.left) * skala));
    }

    const tulis = () => {
      skor.textContent = `${poin} / ${TARGET} 🍓 · ${Math.ceil(Math.max(0, sisa))}s`;
    };

    function bersihItem() {
      item.forEach((i) => i.e.remove());
      item = [];
      area.querySelectorAll(".g-pop").forEach((e) => e.remove());
    }

    // angka kecil melayang di atas keranjang: +1 / +3 / -2
    function popup(teks, bagus) {
      const e = document.createElement("span");
      e.className = "g-pop " + (bagus ? "bagus" : "buruk");
      e.textContent = teks;
      e.style.left = x + "px";
      area.appendChild(e);
      e.animate(
        [
          { transform: "translate(-50%, 0) scale(.7)", opacity: 0 },
          { transform: "translate(-50%, -16px) scale(1.1)", opacity: 1, offset: 0.25 },
          { transform: "translate(-50%, -46px) scale(1)", opacity: 0 },
        ],
        { duration: 750, easing: "ease-out" }
      ).onfinish = () => e.remove();
    }

    // keranjang TIDAK bergerak saat menangkap; hanya berkedip cahaya sebentar
    // (pink untuk 🍓/💗, kelabu untuk 🐛)
    function sambut(baik) {
      kr.animate(
        [
          { filter: "none" },
          { filter: baik
              ? "drop-shadow(0 0 10px rgba(255, 90, 130, .95)) brightness(1.08)"
              : "drop-shadow(0 0 8px rgba(70, 60, 70, .8)) brightness(.85)", offset: 0.3 },
          { filter: "none" },
        ],
        { duration: 320, easing: "ease-out" }
      );
    }

    function selesai(menang) {
      jalan = false;
      cancelAnimationFrame(raf);
      bersihItem();

      if (menang) {
        info.textContent = "yeayy kamu jago bangett! 🥳🍓";
        confetti(90);
        bm.classList.add("tersembunyi");
        bl.textContent = "lanjut 🎁";
      } else {
        info.textContent = "yahh waktunya habis 🥹 coba lagi yaa";
        bm.textContent = "coba lagi 🍓";
        bm.classList.remove("tersembunyi");
        bl.textContent = "lewati aja ›";
      }

      bl.classList.remove("tersembunyi");
    }

    function frame(now) {
      if (!jalan) return;

      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      sisa -= dt;
      spawn -= dt;

      const W = area.clientWidth, H = area.clientHeight;

      // keranjang meluncur halus menuju jari / mouse
      x += (tujuan - x) * (1 - Math.exp(-dt * 22));
      taruh();

      if (spawn <= 0) {
        spawn = R(0.5, 0.8);
        const r = Math.random();
        const j = r < 0.68 ? { t: "🍓", v: 1 } : r < 0.84 ? { t: "🐛", v: -2 } : { t: "💗", v: 3 };
        const e = document.createElement("span");
        e.className = "g-item";
        e.textContent = j.t;
        const ix = R(24, W - 24);
        e.style.left = ix - 14 + "px";
        e.style.transform = "translateY(-30px)";
        area.appendChild(e);
        item.push({ e, ix, y: -30, py: -30, v: j.v, kec: R(150, 230) + (WAKTU - sisa) * 3 });
      }

      // bibir keranjang: item dihitung tertangkap saat bagian tengahnya melewati garis ini
      const bibir = H - 46;

      for (const i of item.slice()) {
        i.py = i.y;
        i.y += i.kec * dt;
        i.e.style.transform = `translateY(${i.y.toFixed(1)}px)`;

        const tengahLama = i.py + 16, tengah = i.y + 16;

        if (tengahLama < bibir && tengah >= bibir && Math.abs(i.ix - x) < 36) {

          poin = Math.max(0, poin + i.v);
          item.splice(item.indexOf(i), 1);

          // item meluncur masuk ke keranjang lalu mengecil, bukan hilang mendadak
          const e = i.e;
          e.animate(
            [
              { transform: `translateY(${i.y}px) scale(1)`, opacity: 1 },
              { transform: `translateY(${i.y + 10}px) scale(.4)`, opacity: 0 },
            ],
            { duration: 140, easing: "ease-in", fill: "forwards" }
          ).onfinish = () => e.remove();

          sambut(i.v > 0);
          popup(i.v > 0 ? "+" + i.v : String(i.v), i.v > 0);

        } else if (i.y > H) {
          i.e.remove();
          item.splice(item.indexOf(i), 1);
        }
      }

      tulis();

      if (poin >= TARGET) return selesai(true);
      if (sisa <= 0) return selesai(false);

      raf = requestAnimationFrame(frame);
    }

    function mulai() {
      bersihItem();
      poin = 0;
      sisa = WAKTU;
      spawn = 0;
      jalan = true;
      info.textContent = "geser keranjangnya! hindari 🐛";
      bm.classList.add("tersembunyi");
      bl.classList.add("tersembunyi");
      tulis();
      prev = performance.now();
      raf = requestAnimationFrame(frame);
    }

    const scene = $("#scene-game");
    scene.addEventListener("pointermove", (e) => jalan && geser(e.clientX));
    scene.addEventListener("pointerdown", (e) => jalan && geser(e.clientX));

    addEventListener("keydown", (e) => {
      if (!jalan) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); tujuan = Math.max(30, tujuan - 60); }
      if (e.key === "ArrowRight") { e.preventDefault(); tujuan = Math.min(area.clientWidth - 30, tujuan + 60); }
    });

    bm.addEventListener("click", mulai);
    bl.addEventListener("click", () => keKado());

    return function siapkan() {
      jalan = false;
      cancelAnimationFrame(raf);
      bersihItem();
      poin = 0;
      sisa = WAKTU;
      tulis();
      info.textContent = `geser keranjangnya, tangkap ${TARGET} 🍓 dalam ${WAKTU} detik (hindari 🐛)`;
      bm.textContent = "mulai 🍓";
      bm.classList.remove("tersembunyi");
      bl.classList.add("tersembunyi");
      x = tujuan = area.clientWidth / 2 || 200;
      taruh();
    };
  }

  const siapkanGame = initGame();

  window.keGame = function () {
    keScene("scene-game");
    siapkanGame();
  };

  if (location.hash === "#game") window.keGame();

  return { alam, jatuh, terbang, daun, kata, reset };
})();
