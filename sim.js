(function () {
  const $ = (id) => document.getElementById(id);
  const rp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
  const pct = (n) => Math.round(n) + "%";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- data contoh ---------- */
  const PERSONA = {
    santi: { nama: "Santi", sem: 6, minat: "Kebijakan publik", kota: "Jakarta", tinggal: "kos", gaji: 2500000, ket: "Perantau, semester 6" },
    arya: { nama: "Arya", sem: 7, minat: "Perbankan", kota: "Surabaya", tinggal: "rumah", gaji: 3000000, ket: "Semester 7" }
  };
  const JOBS = [
    { t: "Magang Analis Kebijakan Ekonomi", o: "Instansi pemerintah (contoh)", k: "Jakarta", m: "Kebijakan publik", g: 2500000, s: [5, 6, 7, 8], d: "3 bulan" },
    { t: "Magang Riset dan Data Ekonomi", o: "Lembaga riset (contoh)", k: "Remote", m: "Riset dan data", g: 1500000, s: [5, 6, 7, 8], d: "4 bulan" },
    { t: "Magang Operasional Perbankan", o: "Bank (contoh)", k: "Surabaya", m: "Perbankan", g: 3000000, s: [6, 7, 8], d: "6 bulan" },
    { t: "Magang Pemasaran Digital", o: "Startup lokal (contoh)", k: "Malang", m: "Pemasaran", g: 1000000, s: [5, 6, 7, 8], d: "3 bulan" },
    { t: "Magang Staf Perencanaan Daerah", o: "Pemerintah daerah (contoh)", k: "Malang", m: "Kebijakan publik", g: 0, s: [6, 7, 8], d: "3 bulan" },
    { t: "Magang Analis Kredit", o: "Lembaga keuangan (contoh)", k: "Jakarta", m: "Perbankan", g: 3500000, s: [7, 8], d: "6 bulan" },
    { t: "Magang Data Analyst", o: "Perusahaan teknologi (contoh)", k: "Remote", m: "Riset dan data", g: 2000000, s: [6, 7, 8], d: "4 bulan" },
    { t: "Magang Komunikasi dan Humas", o: "Organisasi nirlaba (contoh)", k: "Surabaya", m: "Pemasaran", g: 0, s: [5, 6, 7], d: "3 bulan" }
  ];
  const CITY = {
    Malang: { kos: 900000, makan: 1300000, trans: 350000, lain: 400000 },
    Jakarta: { kos: 1800000, makan: 1700000, trans: 700000, lain: 600000 },
    Surabaya: { kos: 1200000, makan: 1400000, trans: 450000, lain: 450000 },
    Bandung: { kos: 1100000, makan: 1350000, trans: 400000, lain: 420000 },
    Yogyakarta: { kos: 800000, makan: 1200000, trans: 300000, lain: 380000 }
  };
  const MINAT = ["Kebijakan publik", "Perbankan", "Riset dan data", "Pemasaran"];
  const ROAD = [
    ["Tentukan 2 bidang minat", "Pilih bidang dan jenis instansi yang dituju."],
    ["Perbarui CV satu halaman", "Fokus pada hasil, bukan daftar tugas."],
    ["Siapkan portofolio", "Tugas kuliah, riset, atau proyek organisasi."],
    ["Cek biaya hidup kota tujuan", "Bandingkan uang saku dengan biaya kos, makan, transportasi."],
    ["Daftar ke 10 lowongan", "Catat tenggat dan status tiap lamaran."],
    ["Latihan wawancara", "Siapkan cerita singkat dan pertanyaan balik."],
    ["Urus surat pengantar kampus", "Tanyakan syarat ke prodi atau career center."],
    ["Evaluasi dan tindak lanjut", "Catat umpan balik, lalu kirim lamaran berikutnya."]
  ];
  const STATUS = ["Rencana", "Terkirim", "Wawancara", "Hasil"];

  // cohort fiktif deterministik untuk dashboard kampus dan estimasi listing
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const R = rng(2026);
  const KOTAS = ["Malang", "Jakarta", "Surabaya", "Remote", "Bandung"];
  const COHORT = Array.from({ length: 120 }, () => {
    const profil = R() < 0.7, daftar = profil && R() < 0.55, wawancara = daftar && R() < 0.4, terima = wawancara && R() < 0.35;
    return { minat: MINAT[Math.floor(R() * 4)], sem: 5 + Math.floor(R() * 4), kota: KOTAS[Math.floor(R() * 5)], gaji: 1000000 + Math.floor(R() * 6) * 500000, profil, daftar, wawancara, terima };
  });

  /* ---------- state ---------- */
  const S = {
    phase: 1, role: "santi", view: "profil", premium: false, step: 0, kotaSel: "Jakarta", gajiSel: null,
    done: { santi: {}, arya: {} },
    tk: {
      santi: [{ o: "Instansi pemerintah (contoh)", r: "Magang Analis Kebijakan Ekonomi", st: 0 }, { o: "Lembaga riset (contoh)", r: "Magang Riset dan Data Ekonomi", st: 0 }, { o: "Pemerintah daerah (contoh)", r: "Magang Staf Perencanaan Daerah", st: 1 }],
      arya: [{ o: "Bank (contoh)", r: "Magang Operasional Perbankan", st: 1 }, { o: "Lembaga keuangan (contoh)", r: "Magang Analis Kredit", st: 0 }]
    },
    listings: [], lastListing: null
  };

  const MENU = {
    mhs: [["profil", "Profil", 1], ["cari", "Cari magang", 1], ["kota", "Biaya kota", 1], ["roadmap", "Roadmap", 1], ["tracker", "Tracker", 2], ["premium", "Premium", 2]],
    perusahaan: [["listing", "Pasang listing", 3]],
    kampus: [["dash", "Dashboard", 3]]
  };
  const menuOf = () => (S.role === "perusahaan" ? MENU.perusahaan : S.role === "kampus" ? MENU.kampus : MENU.mhs);
  const isMhs = () => S.role === "santi" || S.role === "arya";
  const P = () => PERSONA[S.role] || PERSONA.santi;

  const STORY = [
    { d: "Sen", t: "Santi membuat profil", set: { phase: 1, role: "santi", view: "profil" }, n: "Santi mengisi profil satu kali: semester, minat, kota tujuan, dan uang saku yang diharapkan. Semua rekomendasi berikutnya bertumpu pada profil ini.", m: "Yang diukur di Fase 1: berapa persen pengunjung yang menyelesaikan profil." },
    { d: "Sel", t: "Melihat rekomendasi", set: { phase: 1, role: "santi", view: "cari" }, n: "Lowongan diurutkan dengan skor kecocokan sederhana (minat, kota, semester, uang saku). Skor ini aturan, belum model pembelajaran mesin.", m: "Yang diukur: berapa banyak lowongan yang dibuka dan disimpan per pengunjung." },
    { d: "Rab", t: "Mengecek biaya kota", set: { phase: 1, role: "santi", view: "kota", kotaSel: "Jakarta", gajiSel: 2500000 }, n: "Santi tertarik pada lowongan di Jakarta. Destination Intelligence menunjukkan uang saku Rp2,5 juta belum menutup biaya hidup di sana, sehingga ia bisa membandingkan dengan kota lain sebelum melamar.", m: "Angka biaya adalah asumsi ilustrasi tim, bukan data resmi." },
    { d: "Kam", t: "Mengikuti roadmap", set: { phase: 1, role: "santi", view: "roadmap" }, n: "Delapan langkah persiapan dengan progres. Di Fase 1 ini gratis dan berfungsi sebagai pintu masuk pengguna.", m: "Yang diukur: berapa persen pengguna yang menyelesaikan minimal empat langkah." },
    { d: "Jum", t: "Melacak lamaran", set: { phase: 2, role: "santi", view: "tracker", premium: false }, n: "Fase 2 membuka tracker lamaran. Santi menggeser status dari Rencana sampai Hasil. Pengingat tenggat sengaja dikunci sebagai nilai tambah Premium.", m: "Yang diukur: berapa banyak lamaran yang dicatat per pengguna aktif." },
    { d: "Sab", t: "Mempertimbangkan Premium", set: { phase: 2, role: "santi", view: "premium", premium: false }, n: "Premium Rp29.000 per bulan. Coba aktifkan, lalu buka Tracker dan Roadmap untuk melihat pengingat tenggat. Tidak ada pembayaran nyata.", m: "Asumsi model: konversi 4% dan churn 12% per bulan. Keduanya belum teruji." },
    { d: "B2B", t: "Perusahaan memasang listing", set: { phase: 3, role: "perusahaan", view: "listing" }, n: "Di Fase 3 perusahaan membayar listing Rp299.000 untuk menjangkau mahasiswa yang relevan. Isi formulir, lalu ganti ke Santi dan buka Cari magang: listing barunya muncul dengan label berbayar.", m: "Asumsi model: 3 listing per 1.000 pengguna. Belum ada bukti minat membayar." },
    { d: "Kampus", t: "Kampus melihat agregat", set: { phase: 3, role: "kampus", view: "dash" }, n: "Career center melihat gambaran agregat tanpa data pribadi: minat, kota tujuan, dan alur dari profil sampai diterima. Fitur ini masih tahap uji coba.", m: "Angka di dashboard berasal dari 120 mahasiswa fiktif." }
  ];

  /* ---------- helpers ---------- */
  function scoreJob(j, p) {
    let sc = 30;
    if (j.s.includes(p.sem)) sc += 20;
    if (j.m === p.minat) sc += 25;
    if (j.k === p.kota) sc += 10;
    if (j.g > 0) sc += 10;
    if (j.k === "Remote") sc += 5;
    return Math.min(sc, 100);
  }
  const allJobs = () => [...S.listings.map((l) => ({ ...l, paid: true })), ...JOBS];

  /* ---------- views ---------- */
  const V = {};
  V.profil = () => {
    const p = P();
    const c = CITY[p.kota];
    return `<h3>Profil ${esc(p.nama)}</h3><p class="hint">${esc(p.ket)}. Persona simulasi (hipotesis tim), bukan wawancara.</p>
      <div class="kv"><div><span>Semester</span><b>${p.sem}</b></div><div><span>Minat</span><b>${esc(p.minat)}</b></div><div><span>Kota tujuan</span><b>${esc(p.kota)}</b></div><div><span>Tinggal</span><b>${p.tinggal === "kos" ? "Kos" : "Rumah / keluarga"}</b></div><div><span>Uang saku diharapkan</span><b>${rp(p.gaji)}/bln</b></div></div>
      <div class="res">Dari profil ini, sistem menyiapkan rekomendasi lowongan, perbandingan biaya hidup di ${esc(p.kota)} (sekitar ${rp(c.kos * (p.tinggal === "kos" ? 1 : 0) + c.makan + c.trans + c.lain)} per bulan), dan roadmap persiapan.</div>`;
  };

  V.cari = () => {
    const p = P();
    const rows = allJobs().map((j) => ({ ...j, sc: scoreJob(j, p) })).sort((a, b) => b.sc - a.sc).slice(0, 6);
    return `<h3>Rekomendasi untuk ${esc(p.nama)}</h3><p class="hint">Diurutkan dari skor kecocokan tertinggi. Data contoh.</p>
      <div class="jobs">${rows.map((j) => `<div class="job2"><div><h4>${esc(j.t)}${j.paid ? '<span class="badge">Listing berbayar (simulasi)</span>' : ""}</h4><p>${esc(j.o)} · ${esc(j.k)} · ${j.g ? rp(j.g) + "/bln" : "Tidak dibayar"} · ${esc(j.d)}</p></div><div class="sc"><b>${j.sc}</b><small>skor cocok</small></div></div>`).join("")}</div>`;
  };

  V.kota = () => {
    const p = P();
    const kota = S.kotaSel in CITY ? S.kotaSel : p.kota in CITY ? p.kota : "Jakarta";
    const gaji = S.gajiSel != null ? S.gajiSel : p.gaji;
    const tot = (c, kos) => (kos ? c.kos : 0) + c.makan + c.trans + c.lain;
    const col = (name, c, kos) => `<div class="col"><h4>${name}</h4>${kos ? `<div class="ln"><span>Kos</span><b>${rp(c.kos)}</b></div>` : '<div class="ln"><span>Kos</span><b>Rp0 (keluarga)</b></div>'}<div class="ln"><span>Makan</span><b>${rp(c.makan)}</b></div><div class="ln"><span>Transportasi</span><b>${rp(c.trans)}</b></div><div class="ln"><span>Lain-lain</span><b>${rp(c.lain)}</b></div><div class="ln tot"><span>Total</span><b>${rp(tot(c, kos))}</b></div></div>`;
    const t1 = tot(CITY[kota], p.tinggal === "kos"), sel = gaji - t1;
    const opts = [0, 1000000, 1500000, 2000000, 2500000, 3000000, 3500000];
    return `<h3>Destination Intelligence</h3><p class="hint">Bandingkan uang saku dengan biaya hidup kota tujuan. Estimasi ilustrasi tim, bukan data resmi.</p>
      <div class="form row2"><label>Kota tujuan<select data-act="kota">${Object.keys(CITY).map((k) => `<option ${k === kota ? "selected" : ""}>${k}</option>`).join("")}</select></label>
      <label>Uang saku per bulan<select data-act="gaji">${opts.map((o) => `<option value="${o}" ${o === gaji ? "selected" : ""}>${o ? rp(o) : "Tidak dibayar"}</option>`).join("")}</select></label></div>
      <div class="cmp">${col(esc(kota) + " (tujuan)", CITY[kota], p.tinggal === "kos")}${col("Malang (kota kuliah)", CITY.Malang, true)}</div>
      <div class="res ${sel < 0 ? "bad" : ""}">${sel < 0 ? "Defisit" : "Sisa"} per bulan di ${esc(kota)}: <b>${rp(Math.abs(sel))}</b><br>${sel < 0 ? "Uang saku belum menutup biaya hidup. Pertimbangkan kota lain, tinggal bersama keluarga, atau program dengan tunjangan lebih besar." : "Uang saku menutup estimasi biaya hidup."}</div>`;
  };

  V.roadmap = () => {
    const d = S.done[S.role], n = Object.values(d).filter(Boolean).length, p = Math.round((n / ROAD.length) * 100);
    return `<h3>Roadmap persiapan</h3><p class="hint">${p}% selesai.${S.premium ? " Pengingat tenggat aktif (Premium)." : " Pengingat tenggat tersedia di Premium."}</p>
      <div class="pbar"><i style="width:${p}%"></i></div>
      <ul class="check">${ROAD.map((s, i) => `<li class="${d[i] ? "done" : ""}"><label><input type="checkbox" data-act="road" data-i="${i}" ${d[i] ? "checked" : ""}><span><b>${s[0]}</b><small>${s[1]}</small></span>${S.premium && !d[i] ? `<span class="due">Hari ke-${i * 2 + 2}</span>` : ""}</label></li>`).join("")}</ul>`;
  };

  V.tracker = () => {
    const items = S.tk[S.role];
    return `<h3>Tracker lamaran</h3><p class="hint">${S.premium ? "Pengingat tenggat aktif (Premium)." : "Pengingat tenggat dikunci. Aktifkan Premium untuk membukanya."}</p>
      <div class="board2">${STATUS.map((st, si) => { const xs = items.map((x, i) => ({ ...x, i })).filter((x) => x.st === si); return `<div><h5><span>${st}</span><span>${xs.length}</span></h5>${xs.map((x) => `<div class="tk"><b>${esc(x.r)}</b><small>${esc(x.o)}</small>${S.premium && si < 2 ? '<small class="due">Pengingat: tenggat 3 hari lagi</small>' : ""}${si < 3 ? `<button class="mini" data-act="adv" data-i="${x.i}">Maju ke ${STATUS[si + 1]}</button>` : ""}</div>`).join("")}</div>`; }).join("")}</div>`;
  };

  V.premium = () => {
    const price = 29000, promo = 0.1, churn = 0.12, cac = 202757, varc = 2783;
    const contrib = price * (1 - promo) - varc, ltv = contrib / churn, ratio = ltv / cac;
    return `<h3>Premium</h3><p class="hint">Dasar kurasi tetap gratis.</p>
      <div class="pay"><div class="price">${rp(price)} <small>/ bulan</small></div>
      <ul><li>Pengingat tenggat lamaran dan roadmap</li><li>Analisis biaya kota yang lebih rinci</li><li>Personalisasi rekomendasi</li></ul>
      <button class="btn small" data-act="prem">${S.premium ? "Premium aktif (klik untuk menonaktifkan)" : "Aktifkan Premium (simulasi)"}</button></div>
      <div class="res" style="margin-top:16px">Hitungan model pada asumsi Base: kontribusi ${rp(contrib)} per bulan, LTV ${rp(ltv)}, CAC ${rp(cac)}, jadi LTV/CAC <b>${ratio.toFixed(2).replace(".", ",")}x</b>. Langganan saja belum cukup, karena itu model bergantung pada listing B2B dan dashboard kampus.</div>`;
  };

  V.listing = () => {
    const ll = S.lastListing;
    return `<h3>Pasang listing magang</h3><p class="hint">Sisi perusahaan. Harga listing Rp299.000. Tidak ada pembayaran nyata.</p>
      <form class="form" id="lform"><div class="row2"><label>Judul posisi<input name="t" required value="Magang Analis Ekonomi"></label><label>Nama perusahaan<input name="o" required value="Perusahaan contoh"></label></div>
      <div class="row2"><label>Bidang<select name="m">${MINAT.map((m) => `<option>${m}</option>`).join("")}</select></label><label>Kota<select name="k">${KOTAS.map((k) => `<option>${k}</option>`).join("")}</select></label></div>
      <div class="row2"><label>Uang saku per bulan<select name="g"><option value="0">Tidak dibayar</option><option value="1500000">Rp1.500.000</option><option value="2500000" selected>Rp2.500.000</option><option value="3500000">Rp3.500.000</option></select></label><label>Durasi<select name="d"><option>3 bulan</option><option>4 bulan</option><option>6 bulan</option></select></label></div>
      <button class="btn small" type="submit">Bayar listing Rp299.000 (simulasi)</button></form>
      ${ll ? `<div class="res">Listing "<b>${esc(ll.t)}</b>" tayang. Dari 120 mahasiswa simulasi, sekitar <b>${ll.rel}</b> berminat pada bidang ${esc(ll.m)} dan berada di semester 5 ke atas. Ganti ke Santi atau Arya, lalu buka Cari magang untuk melihat tampilannya.</div>` : ""}`;
  };

  V.dash = () => {
    const n = COHORT.length, cnt = (f) => COHORT.filter(f).length;
    const byMinat = MINAT.map((m) => [m, cnt((s) => s.minat === m)]);
    const byKota = KOTAS.map((k) => [k, cnt((s) => s.kota === k)]);
    const avg = COHORT.reduce((a, s) => a + s.gaji, 0) / n;
    const fun = [["Profil lengkap", cnt((s) => s.profil)], ["Mendaftar minimal 1 lowongan", cnt((s) => s.daftar)], ["Sampai wawancara", cnt((s) => s.wawancara)], ["Diterima", cnt((s) => s.terima)]];
    const bar = (rows, max) => rows.map(([l, v]) => `<div class="bar2"><span>${l}</span><div class="tr"><i style="width:${(v / max) * 100}%"></i></div><b>${v}</b></div>`).join("");
    return `<h3>Dashboard kampus</h3><p class="hint">Agregat tanpa data pribadi. Berasal dari ${n} mahasiswa fiktif.</p>
      <div class="kpis"><div><small>Mahasiswa</small><b>${n}</b></div><div><small>Profil lengkap</small><b>${pct((fun[0][1] / n) * 100)}</b></div><div><small>Diterima</small><b>${fun[3][1]}</b></div><div><small>Rata-rata uang saku target</small><b>${rp(avg)}</b></div></div>
      <h4>Minat</h4><div class="bars">${bar(byMinat, Math.max(...byMinat.map((x) => x[1])))}</div>
      <h4>Kota tujuan</h4><div class="bars">${bar(byKota, Math.max(...byKota.map((x) => x[1])))}</div>
      <h4>Alur dari profil sampai diterima</h4><div class="bars">${bar(fun, n)}</div>`;
  };

  /* ---------- render ---------- */
  function lockedHtml(min) {
    return `<div class="locked"><b>Terbuka di Fase ${min}</b>Ganti fase pengembangan di atas untuk melihat fitur ini.</div>`;
  }

  function render() {
    document.querySelectorAll("#seg-phase button").forEach((b) => b.classList.toggle("on", +b.dataset.p === S.phase));
    document.querySelectorAll("#seg-role button").forEach((b) => b.classList.toggle("on", b.dataset.r === S.role));

    $("steps").innerHTML = STORY.map((s, i) => `<li class="${i === S.step ? "on" : ""} ${i < S.step ? "done" : ""}"><button data-act="step" data-i="${i}"><b>${s.d}</b><span>${s.t}</span></button></li>`).join("");

    const menu = menuOf();
    const who = isMhs() ? `<div class="who"><b>${esc(P().nama)}</b>${esc(P().ket)}</div>` : `<div class="who"><b>${S.role === "perusahaan" ? "Perusahaan" : "Career center"}</b>Contoh</div>`;
    $("side").innerHTML = who + menu.map(([id, label, min]) => `<button data-act="view" data-v="${id}" class="${S.view === id ? "on" : ""}">${label}${min > S.phase ? `<span class="lock">Fase ${min}</span>` : ""}</button>`).join("");

    const cur = menu.find((m) => m[0] === S.view) || menu[0];
    S.view = cur[0];
    $("main").innerHTML = cur[2] > S.phase ? lockedHtml(cur[2]) : V[S.view]();

    const st = STORY[S.step];
    $("narr").innerHTML = `<b>${st.d}: ${st.t}.</b> ${st.n}<small>${st.m}</small>`;
    $("prev").disabled = S.step === 0;
    $("next").disabled = S.step === STORY.length - 1;
  }

  function goStep(i) {
    S.step = Math.max(0, Math.min(STORY.length - 1, i));
    const s = STORY[S.step].set;
    if (s.phase != null) S.phase = s.phase;
    if (s.role) S.role = s.role;
    if (s.view) S.view = s.view;
    if (s.premium != null) S.premium = s.premium;
    if (s.kotaSel) S.kotaSel = s.kotaSel;
    if (s.gajiSel != null) S.gajiSel = s.gajiSel;
    render();
  }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act],[data-p],[data-r]");
    if (!t) return;
    if (t.dataset.p) { S.phase = +t.dataset.p; render(); return; }
    if (t.dataset.r) {
      S.role = t.dataset.r;
      S.view = isMhs() ? (menuOf().some((m) => m[0] === S.view) ? S.view : "profil") : menuOf()[0][0];
      S.gajiSel = null; S.kotaSel = null;
      render(); return;
    }
    const a = t.dataset.act;
    if (a === "step") goStep(+t.dataset.i);
    else if (a === "view") { S.view = t.dataset.v; render(); }
    else if (a === "adv") { const it = S.tk[S.role][+t.dataset.i]; if (it && it.st < 3) it.st++; render(); }
    else if (a === "prem") { S.premium = !S.premium; render(); }
  });
  $("prev").addEventListener("click", () => goStep(S.step - 1));
  $("next").addEventListener("click", () => goStep(S.step + 1));

  document.addEventListener("change", (e) => {
    const t = e.target, a = t.dataset && t.dataset.act;
    if (a === "road") { S.done[S.role][t.dataset.i] = t.checked; render(); }
    else if (a === "kota") { S.kotaSel = t.value; render(); }
    else if (a === "gaji") { S.gajiSel = +t.value; render(); }
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id !== "lform") return;
    e.preventDefault();
    const f = new FormData(e.target);
    const l = { t: String(f.get("t")).trim(), o: String(f.get("o")).trim(), m: f.get("m"), k: f.get("k"), g: +f.get("g"), d: f.get("d"), s: [5, 6, 7, 8] };
    l.rel = COHORT.filter((s) => s.minat === l.m && s.sem >= 5).length;
    S.listings.unshift(l);
    S.lastListing = l;
    render();
  });

  goStep(0);
})();
