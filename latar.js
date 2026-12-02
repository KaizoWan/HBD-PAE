/* Latar belakang bergantian (crossfade) untuk tiap bab / potongan lagu */
window.Latar = (() => {
  const lapis = [0, 1].map(() => {
    const d = document.createElement("div");
    d.className = "latar-lapis";
    d.setAttribute("aria-hidden", "true");
    document.body.prepend(d);
    return d;
  });
  let sekarang = 0;

  function set(mood, j) {
    if (!mood) { lapis.forEach(l => (l.style.opacity = 0)); return; }
    const kunci = mood === "badai" ? "badai-" + (j || 0) : mood;
    const baru = lapis[sekarang ^ 1];
    baru.dataset.k = kunci;
    baru.style.opacity = 1;
    lapis[sekarang].style.opacity = 0;
    sekarang ^= 1;
  }
  return { set };
})();
