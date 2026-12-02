// ===== WOW LAYER ✨ — jejak kilau, ledakan hati, bintang kerlip =====
(() => {
  const ikon = ["✨", "🍓", "💗", "🤍", "🎀", "⭐"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pilih = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function pop(x, y, emoji, jarak = 70, dur = 900, ukuran = 18) {
    const s = document.createElement("span");
    s.className = "pcl";
    s.textContent = emoji;
    s.style.cssText = `left:${x}px;top:${y}px;font-size:${ukuran}px`;
    document.body.appendChild(s);
    const a = rand(0, 6.283), d = jarak * rand(0.5, 1);
    s.animate(
      [
        { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d + 28}px)) scale(1.1) rotate(${rand(-90, 90)}deg)`, opacity: 0 },
      ],
      { duration: dur, easing: "cubic-bezier(.2,.8,.3,1)" }
    ).onfinish = () => s.remove();
  }

  // 1. jejak kilau saat kursor/jari bergerak
  let terakhir = 0;
  addEventListener("pointermove", (e) => {
    const t = performance.now();
    if (t - terakhir < 70) return;
    terakhir = t;
    pop(e.clientX, e.clientY, pilih(["✨", "💗", "✦"]), 34, 800, rand(10, 17));
  });

  // 2. ledakan hati kecil tiap tap
  addEventListener("pointerdown", (e) => {
    for (let i = 0; i < 8; i++) pop(e.clientX, e.clientY, pilih(ikon), 80, 900, rand(14, 22));
  });

  // 3. meriam confetti dari dua sudut, nempel ke confetti() lama
  function meriam(n) {
    for (const sisi of [0, 1]) {
      for (let i = 0; i < Math.min(n / 6, 24); i++) {
        const s = document.createElement("span");
        s.className = "pcl";
        s.textContent = pilih(ikon);
        s.style.cssText = `left:${sisi ? "100vw" : "0"};top:100vh;font-size:${rand(16, 26)}px`;
        document.body.appendChild(s);
        const dx = (sisi ? -1 : 1) * rand(80, innerWidth * 0.7), naik = -rand(innerHeight * 0.35, innerHeight * 0.9);
        s.animate(
          [
            // naik melambat (ease-out) sampai puncak, lalu jatuh
            // makin cepat (ease-in): puncaknya jadi mulus.
            { transform: "translate(-50%,0) scale(.4)", opacity: 1, easing: "cubic-bezier(.12,.65,.35,1)" },
            { transform: `translate(${dx * 0.7}px,${naik}px) rotate(${rand(120, 360)}deg)`, opacity: 1, offset: 0.5, easing: "cubic-bezier(.5,0,.9,.55)" },
            { transform: `translate(${dx}px,${-naik * 0.12}px) rotate(${rand(360, 720)}deg)`, opacity: 0 },
          ],
          { duration: rand(1800, 2900), easing: "linear", delay: rand(0, 250) }
        ).onfinish = () => s.remove();
      }
    }
  }
  if (typeof window.confetti === "function") {
    const asli = window.confetti;
    window.confetti = (n = 120) => { asli(n); meriam(n); };
  }

  // 4. hujan kilau tiap pindah scene
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.target.classList?.contains("scene") && m.target.classList.contains("active") && !(m.oldValue || "").includes("active")) {
        for (let i = 0; i < 14; i++) setTimeout(() => pop(rand(0.15, 0.85) * innerWidth, rand(0.2, 0.7) * innerHeight, pilih(ikon), 60, 1100, rand(14, 24)), i * 40);
      }
    }
  });
  document.querySelectorAll(".scene").forEach((s) => obs.observe(s, { attributes: true, attributeFilter: ["class"], attributeOldValue: true }));

  // 5. bintang kerlip di latar
  const n = innerWidth < 700 ? 12 : 22;
  for (let i = 0; i < n; i++) {
    const b = document.createElement("span");
    b.className = "bintang";
    b.textContent = pilih(["✦", "✧", "·"]);
    b.style.cssText = `left:${rand(0, 100)}vw;top:${rand(0, 100)}vh;font-size:${rand(10, 22)}px;--d:${rand(2, 4.5)}s;--w:${rand(0, 3)}s`;
    document.body.appendChild(b);
  }
})();
