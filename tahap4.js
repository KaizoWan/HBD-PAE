// =====================================================
//  TAHAP 4 — toples alasan, kuis, kado, credit
//  Pintu masuk: keToples()  (dipanggil di akhir cerita.js)
// =====================================================
function mainkanLaguPenutup(konf) {
  if (konf && konf.lagu) Pemutar.lagu(konf.lagu, konf.mulai || 0);
}

// ---------- TOPLES ----------
function keToples() {
  keScene("scene-toples");
  mainkanLaguPenutup(CONFIG.laguMainMain);
}

function initToples() {
  const daftar = CONFIG.alasan || [];
  const toples = $("#toples");
  const kaca = $("#toples-kaca");
  const warna = ["#f9b8c8", "#fde0e7", "#fff6e9", "#e5566f", "#bfe3bf"];
  const total = daftar.length;
  const minimal = Math.min(5, total);

  // kertas-kertas kecil di dalam toples
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("span");
    s.className = "slip";
    s.style.background = acak(warna);
    s.style.left = 8 + Math.random() * 120 + "px";
    s.style.bottom = 4 + Math.floor(i / 4) * 34 + Math.random() * 10 + "px";
    s.style.transform = `rotate(${Math.random() * 90 - 45}deg)`;
    kaca.appendChild(s);
  }

  let sisa = daftar.map((_, i) => i).sort(() => Math.random() - 0.5);
  let dibuka = 0;

  const perbaruiHitung = () => {
    $("#toples-hitung").textContent = dibuka ? `${dibuka} dari ${total} alasan` : "";
  };

  toples.addEventListener("click", () => {
    if (!total) return toast("Isi dulu alasan di config.js ya");
    toples.classList.remove("goyang");
    void toples.offsetWidth;
    toples.classList.add("goyang");

    if (!sisa.length) {
      $("#toples-info").textContent = "toplesnya sudah kosong, semua sudah kamu baca 🤍";
      return;
    }
    const alasan = daftar[sisa.pop()];
    const kartu = $("#catatan");
    kartu.classList.remove("tersembunyi");
    kartu.style.setProperty("--miring", (Math.random() * 6 - 3).toFixed(1) + "deg");
    kartu.style.animation = "none";
    void kartu.offsetWidth;
    kartu.style.animation = "";
    $("#catatan-teks").textContent = alasan;

    dibuka++;
    perbaruiHitung();
    $("#toples-info").textContent = sisa.length ? "tap lagi, masih ada 🍓" : "itu yang terakhir 🥹";
    if (dibuka >= minimal) $("#btn-ke-kuis").classList.remove("tersembunyi");
  });

  $("#btn-ke-kuis").addEventListener("click", keKuis);
}

// ---------- KUIS ----------
function keKuis() {
  if (!CONFIG.kuis || !CONFIG.kuis.length) return keGame();
  keScene("scene-kuis");
  tampilSoal(0);
}

function tampilSoal(n) {
  const soal = CONFIG.kuis[n];
  if (!soal) return keGame();
  $("#kuis-nomor").textContent = `pertanyaan ${n + 1} dari ${CONFIG.kuis.length}`;
  $("#kuis-tanya").textContent = soal.tanya;
  $("#kuis-pesan").textContent = "";
  const wadah = $("#kuis-pilihan");
  wadah.innerHTML = "";

  soal.pilihan.forEach((teks, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = teks;
    b.addEventListener("click", async () => {
      if (i === soal.benar) {
        b.classList.add("benar");
        wadah.querySelectorAll("button").forEach((x) => (x.disabled = true));
        $("#kuis-pesan").textContent = "Benerrr 🥳";
        confetti(40);
        await tunggu(1100);
        tampilSoal(n + 1);
      } else {
        b.classList.add("salah");
        b.disabled = true;
        $("#kuis-pesan").textContent = acak(CONFIG.pesanKuisSalah);
      }
    });
    wadah.appendChild(b);
  });
}

// ---------- KADO ----------
function keKado() {
  keScene("scene-kado");
  const k = CONFIG.kado;
  $("#kado-judul").textContent = k.judul;
  $("#kado-petunjuk").textContent = k.petunjuk || "";
  if (k.video) {
    const v = document.createElement("video");
    v.src = k.video;
    v.controls = true;
    v.playsInline = true;
    $("#kado-isi").appendChild(v);
  }
}

function initKado() {
  const box = $("#kado-box");
  box.addEventListener("click", async () => {
    if (box.classList.contains("buka")) return;
    box.classList.add("buka");
    $("#kado-info").classList.add("tersembunyi");
    confetti(110);
    await tunggu(700);
    $("#kado-isi").classList.remove("tersembunyi");
    await tunggu(2500);
    $("#btn-ke-credit").classList.remove("tersembunyi");
  });
  $("#btn-ke-credit").addEventListener("click", keCredit);
}

// ---------- CREDIT ----------
async function keCredit() {
  keScene("scene-credit");
  mainkanLaguPenutup(CONFIG.laguCredit);
  const wadah = $("#credit-isi");
  wadah.innerHTML = "";

  const dari = (CONFIG.surat.tandaTangan || "").replace(/^[—–-]\s*/, "");
  const baris = [
    ["credit-besar", `Happy Birthday Sayangg, ${CONFIG.panggilan}! 🍓`],
    ["credit-sedang", CONFIG.namaLengkap],
    ["credit-kecil", dari ? `dibuat dengan penuhhh sayanggg olehhh ${dari}` : ""],
    ["credit-kecil", `${CONFIG.foto.jumlah} foto, ${CONFIG.bab.length} bab cerita , happy 20 tahunn sayangg! 🎉`],
    ["credit-sedang", "lagu-lagu kita"],
    ...Object.values(CONFIG.lagu).map((l) => ["credit-kecil", `${l.judul} · ${l.artis}`]),
    ["credit-sedang", CONFIG.jarak.penutup],
  ];

  for (const [kelas, teks] of baris) {
    if (!teks) continue;
    const p = document.createElement("p");
    p.className = "credit-baris " + kelas;
    p.textContent = teks;
    wadah.appendChild(p);
    void p.offsetWidth;
    p.classList.add("tampil");
    p.scrollIntoView({ behavior: "smooth", block: "end" });
    await tunggu(kelas === "credit-kecil" ? 900 : 1500);
  }

  const aksi = document.createElement("div");
  aksi.className = "credit-baris credit-aksi";
  const wa = document.createElement("a");
  wa.className = "btn btn-besar";
  wa.href = `https://wa.me/${CONFIG.nomorWA}?text=${encodeURIComponent(CONFIG.pesanWA)}`;
  wa.target = "_blank";
  wa.rel = "noopener";
  wa.textContent = "balas pesan ini 💬";
  const ulang = document.createElement("button");
  ulang.className = "btn";
  ulang.textContent = "ulang dari awal";
  ulang.addEventListener("click", () => location.reload());
  aksi.append(wa, ulang);
  wadah.appendChild(aksi);
  void aksi.offsetWidth;
  aksi.classList.add("tampil");
  aksi.scrollIntoView({ behavior: "smooth", block: "end" });
  confetti(100);
}

// ---------- JALANKAN ----------
initToples();
initKado();

// Untuk tes cepat tanpa lewat cerita: buka index.html#toples / #kuis / #kado / #credit
({ "#toples": keToples, "#kuis": keKuis, "#kado": keKado, "#credit": keCredit })[location.hash]?.();