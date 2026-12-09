/* situs.js: inti pengaturan situs HAPIA (logika, tidak perlu diedit).
   - Nilai bawaan ada di DEF di bawah.
   - Nilai yang kamu ubah lewat admin-situs.html tersimpan di situs-data.js (window.SITUS_DATA) dan menimpa nilai bawaan.
   - Semua halaman (beranda, Corner, absensi, halaman admin) membaca window.SITUS yang sama,
     jadi siapa pun yang membuka situs melihat isi yang sama. */
(function (root) {
  "use strict";

  var DEF = {
    nama: "HAPIA",
    lengkap: "HAPIA",
    sub: "Situs resmi",
    lembaga: "",
    deskripsi: "Situs resmi {nama}: profil, kepengurusan, program kerja, dan agenda kegiatan.",
    logo: { data: "" },
    hero: {
      tag: "Selamat datang di {nama}",
      judul: "Bersama membangun, belajar, dan bertumbuh.",
      lead: "Wadah kebersamaan, pembelajaran, dan kolaborasi bagi seluruh anggota {nama}.",
      tombol1: { teks: "Kenali kami", href: "#profil" },
      tombol2: { teks: "Lihat kalender", href: "#kalender" },
      kartuJudul: "{nama}",
      kartuSub: "Situs resmi"
    },
    stat: { pimpinan: "Pimpinan inti", unit: "Unit kerja", anggota: "Anggota unit kerja", agenda: "Agenda mendatang" },
    profil: {
      judul: "Visi dan misi",
      intro: "Arah gerak yang menjadi pegangan seluruh pengurus dan anggota.",
      tentangJudul: "Tentang {nama}",
      tentang: "",
      visi: "Menjadi wadah kebersamaan dan pembelajaran yang terbuka, tertata, dan bermanfaat bagi seluruh anggota.",
      misi: [
        "Mempererat kebersamaan dan solidaritas antaranggota.",
        "Menyelenggarakan kegiatan belajar dan pengembangan diri yang berkelanjutan.",
        "Menjalankan organisasi secara tertata, transparan, dan akuntabel.",
        "Membuka ruang aspirasi, kolaborasi, dan kemitraan yang luas."
      ]
    },
    pengurus: {
      judul: "Kepengurusan",
      intro: "Pimpinan inti beserta anggota setiap bagian.",
      kosong: "Data kepengurusan belum diisi."
    },
    program: {
      judul: "Program kerja",
      intro: "Rencana aksi selama masa kepengurusan.",
      kosongJudul: "Segera hadir",
      kosong: "Program kerja akan dipublikasikan di halaman ini setelah pembahasan selesai.",
      daftar: []
    },
    kalender: {
      judul: "Kalender kegiatan",
      intro: "Pilih tanggal untuk melihat detail kegiatan. Titik emas menandai hari yang memiliki agenda."
    },
    corner: {
      judul: "{nama} Corner",
      intro: "Ruang khusus tiap bagian untuk layanan, kegiatan, dan evaluasi.",
      teaserJudul: "Satu pintu, banyak corner",
      teaser: "Setiap bagian punya corner sendiri untuk layanan, kegiatan, dan evaluasi. Pencet kerucut untuk memutarnya, lalu pilih corner di bawah."
    },
    aspirasi: {
      judul: "Pujian dan kritik",
      intro: "Suarakan apresiasi atau masukanmu untuk siapa pun di kepengurusan, tanpa perlu menyebut nama."
    },
    asisten: { nama: "Hapi", deskripsi: "Asisten SOP dan buku panduan {nama}" },
    kontak: { alamat: "", email: "", telepon: "", whatsapp: "" },
    sosmed: [],
    footer: { deskripsi: "", hakcipta: "" },
    /* true = tampil, false = disembunyikan dari menu dan beranda */
    modul: { profil: true, pengurus: true, program: true, sop: false, panduan: false, kalender: true, alumni: false, rapot: false, aspirasi: true, corner: true, asisten: false }
  };

  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
  function merge(a, b) {
    var o = {}, k;
    for (k in a) o[k] = isObj(a[k]) ? merge(a[k], {}) : (Array.isArray(a[k]) ? a[k].slice() : a[k]);
    for (k in (b || {})) {
      if (b[k] === undefined || b[k] === null) continue;
      o[k] = isObj(b[k]) && isObj(o[k]) ? merge(o[k], b[k]) : (Array.isArray(b[k]) ? b[k].slice() : b[k]);
    }
    return o;
  }

  var DATA0 = root.SITUS_DATA || {};
  /* Pratinjau dari admin: index.html?pratinjau memakai draf yang tersimpan di peramban admin (tidak memengaruhi pengunjung lain) */
  try {
    if (/[?&]pratinjau/.test(location.search)) { var dr = JSON.parse(localStorage.getItem("hapia-situs-draft") || "null"); if (dr && typeof dr === "object") DATA0 = dr; }
  } catch (e) {}
  var S = merge(DEF, DATA0);
  root.SITUS = S;
  root.SITUS_DEF = DEF;
  root.SITUS_MERGE = merge;

  /* Ganti penanda {nama}, {lengkap}, {lembaga}, {asisten} di dalam teks */
  function T(t) {
    return String(t == null ? "" : t)
      .replace(/\{nama\}/g, S.nama || "")
      .replace(/\{lengkap\}/g, S.lengkap || S.nama || "")
      .replace(/\{lembaga\}/g, S.lembaga || "")
      .replace(/\{asisten\}/g, (S.asisten && S.asisten.nama) || "");
  }
  root.SITUS_T = T;

  function slug(t) {
    return String(t == null ? "" : t).toLowerCase().replace(/&/g, " dan ").replace(/\([^)]*\)/g, " ")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  root.SITUS_SLUG = slug;

  root.SITUS_ON = function (k) {
    var m = (S.modul || {})[k];
    return !(m === false || m === "off" || m === 0);
  };

  /* Daftar "bagian" organisasi, diturunkan dari anggota.js (pimpinan inti dan tiap unit).
     Dipakai SOP, buku panduan, asisten AI, dan formulir agar tidak ada nama bagian yang tertulis mati. */
  root.SITUS_BAGIAN = function () {
    var A = root.ANGGOTA || {}, out = [], seen = {};
    function add(n, g, extra) {
      n = String(n || "").trim(); if (!n) return;
      var s = slug(n) || "bagian", c = s, i = 2;
      while (seen[c]) c = s + "-" + (i++);
      seen[c] = 1;
      var o = { n: n, g: g, slug: c, k: c };
      for (var x in (extra || {})) o[x] = extra[x];
      out.push(o);
    }
    (A.pimpinan || []).forEach(function (p) { add(p.jabatan, "Pimpinan", { pimpinan: true }); });
    (A.unit || []).forEach(function (u) { add(u.nama, u.grup || "Bagian", { unit: true, kepala: u.jabatanKepala || "" }); });
    return out;
  };

  /* Untuk halaman admin: pasang judul tab dan teks nama organisasi.
     Pakai: <script>SITUS_ADMIN("Editor Anggota")</script> di dalam <head> setelah situs.js */
  root.SITUS_ADMIN = function (judul) {
    try { document.title = judul + " | " + S.nama; } catch (e) {}
    document.addEventListener("DOMContentLoaded", function () {
      [].forEach.call(document.querySelectorAll("[data-nama]"), function (el) { el.textContent = T(el.getAttribute("data-nama") || "{nama}"); });
      [].forEach.call(document.querySelectorAll(".sitelogo"), function (el) { el.style.backgroundImage = 'url("' + (S.logo.data || "logo.webp") + '")'; });
      var ic = document.querySelector('link[rel="icon"]');
      if (!ic) { ic = document.createElement("link"); ic.rel = "icon"; document.head.appendChild(ic); }
      ic.href = S.logo.data || "favicon.png";
    });
  };

  /* ------------------------------------------------------------------ */
  /* Beranda: isi semua teks dari pengaturan (dipanggil sekali dari index.html setelah markup) */
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(path) { var o = S; path.split(".").forEach(function (k) { o = o == null ? o : o[k]; }); return o; }
  function safeUrl(u) {
    u = String(u || "").trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(u)) return u;
    if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(u)) return "https://" + u;
    return "";
  }
  root.SITUS_URL = safeUrl;

  var NAVLIST = [
    ["profil", "#profil", "Profil"], ["pengurus", "#pengurus", "Pengurus"], ["program", "#program", "Program"],
    ["sop", "#sop", "SOP"], ["panduan", "#panduan", "Panduan"], ["rapot", "#rapot", "Rapot"],
    ["kalender", "#kalender", "Kalender"], ["alumni", "#alumni", "Alumni"], ["aspirasi", "#aspirasi", "Aspirasi"], ["corner", "#corner", "Corner"]
  ];
  var SECTION = { profil: "profil", pengurus: "pengurus", program: "program", sop: "sop-info", panduan: "panduan-info", kalender: "kalender", alumni: "alumni", rapot: "rapot-info", aspirasi: "aspirasi-info", corner: "corner" };
  root.SITUS_NAVLIST = NAVLIST;

  root.SITUS_APPLY = function () {
    var d = document, de = d.documentElement;

    /* logo unggahan admin menggantikan logo.webp di seluruh situs */
    if (S.logo && S.logo.data) {
      var u = 'url("' + S.logo.data + '")';
      de.style.setProperty("--logo", u); de.style.setProperty("--logo-mark", u);
    }

    /* judul dan meta */
    var ttl = S.nama + (S.sub ? " | " + S.sub : "");
    d.title = ttl;
    function meta(sel, v) { var m = d.querySelector(sel); if (m) m.setAttribute("content", v); }
    meta('meta[name="description"]', T(S.deskripsi));
    meta('meta[property="og:title"]', ttl);
    meta('meta[property="og:description"]', T(S.hero.lead));
    var ic = d.querySelector('link[rel="icon"]'); if (ic && S.logo.data) ic.setAttribute("href", S.logo.data);
    root.SITUS_TITLE0 = ttl;

    /* teks umum: data-s="jalur.ke.nilai" */
    [].forEach.call(d.querySelectorAll("[data-s]"), function (el) {
      var v = get(el.getAttribute("data-s")); if (v == null) return;
      el.textContent = T(v);
    });
    [].forEach.call(d.querySelectorAll("[data-s-aria]"), function (el) {
      var v = get(el.getAttribute("data-s-aria")); if (v != null) el.setAttribute("aria-label", T(v));
    });
    [].forEach.call(d.querySelectorAll("[data-s-href]"), function (el) {
      var v = get(el.getAttribute("data-s-href")); if (v) el.setAttribute("href", v);
    });

    /* profil */
    var P = S.profil, tn = d.getElementById("pf-tentang");
    var vi = d.getElementById("pf-visi"); if (vi) vi.textContent = T(P.visi);
    var mi = d.getElementById("pf-misi");
    if (mi) mi.innerHTML = (P.misi || []).filter(function (x) { return String(x).trim(); }).map(function (x) { return "<li>" + esc(T(x)) + "</li>"; }).join("");
    if (tn) {
      var ts = String(P.tentang || "").trim();
      if (ts) {
        tn.hidden = false;
        tn.querySelector("h3").textContent = T(P.tentangJudul);
        tn.querySelector("div").innerHTML = ts.split(/\n\s*\n/).map(function (p) { return "<p>" + esc(T(p)).replace(/\n/g, "<br>") + "</p>"; }).join("");
      } else tn.hidden = true;
    }

    /* tombol hero */
    [["hero-b1", S.hero.tombol1], ["hero-b2", S.hero.tombol2]].forEach(function (x) {
      var a = d.getElementById(x[0]); if (!a) return;
      var b = x[1] || {};
      if (!b.teks) { a.hidden = true; return; }
      a.textContent = T(b.teks); a.setAttribute("href", safeUrl(b.href) || "#beranda");
      if (/^https?:/i.test(a.getAttribute("href"))) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    });

    /* program kerja */
    var pl = d.getElementById("prog-list"), pt = d.getElementById("prog-teaser"), PG = (S.program.daftar || []).filter(function (x) { return x && x.judul; });
    if (pl && pt) {
      if (PG.length) {
        pt.hidden = true; pl.hidden = false;
        pl.innerHTML = PG.map(function (x) {
          var st = String(x.status || ""), cls = /selesai/i.test(st) ? "done" : /jalan|berlangsung/i.test(st) ? "run" : "plan";
          return '<article class="prog-card"><div class="prog-top">' + (x.bagian ? '<span class="prog-unit">' + esc(x.bagian) + "</span>" : "") +
            (st ? '<span class="prog-st ' + cls + '">' + esc(st) + "</span>" : "") + "</div><h4>" + esc(x.judul) + "</h4>" +
            (x.waktu ? '<p class="prog-when">' + esc(x.waktu) + "</p>" : "") + (x.deskripsi ? "<p>" + esc(x.deskripsi) + "</p>" : "") + "</article>";
        }).join("");
      } else { pl.hidden = true; pt.hidden = false; }
    }

    /* modul yang dimatikan: buang dari menu, beranda, dan footer */
    NAVLIST.forEach(function (n) {
      if (SITUS_ON(n[0])) return;
      var sec = d.getElementById(SECTION[n[0]]); if (sec) sec.remove();
    });
    var nav = d.getElementById("nav");
    if (nav) nav.innerHTML = NAVLIST.filter(function (n) { return SITUS_ON(n[0]); }).map(function (n) { return '<a href="' + n[1] + '">' + n[2] + "</a>"; }).join("");
    var fn = d.getElementById("foot-nav");
    if (fn) fn.innerHTML = NAVLIST.filter(function (n) { return SITUS_ON(n[0]); }).map(function (n) { return '<li><a href="' + n[1] + '">' + (n[0] === "corner" ? esc(T(S.corner.judul)) : n[2]) + "</a></li>"; }).join("");

    /* selang-seling warna latar bagian yang masih tampil */
    var k = 0;
    [].forEach.call(d.querySelectorAll("#home > section"), function (sec) { sec.classList.toggle("alt", k++ % 2 === 1); });

    /* footer: deskripsi, kontak, media sosial */
    var fd = d.getElementById("foot-desc");
    if (fd) {
      var lines = [];
      lines.push(esc(T(S.footer.deskripsi || S.lengkap || S.nama)));
      if (S.lembaga) lines.push(esc(T(S.lembaga)));
      fd.innerHTML = lines.join("<br>");
    }
    var fs = d.getElementById("foot-social"), K = S.kontak || {}, items = "";
    (S.sosmed || []).forEach(function (s) {
      var h = safeUrl(s.url); if (!h || !s.nama) return;
      items += '<li><a href="' + esc(h) + '" target="_blank" rel="noopener noreferrer">' + esc(s.nama) + (s.akun ? " " + esc(s.akun) : "") + "</a></li>";
    });
    if (K.email) items += '<li><a href="mailto:' + esc(K.email) + '">' + esc(K.email) + "</a></li>";
    var wa = String(K.whatsapp || "").replace(/[^\d]/g, "");
    if (wa) items += '<li><a href="https://wa.me/' + wa + '" target="_blank" rel="noopener noreferrer">WhatsApp ' + esc(K.whatsapp) + "</a></li>";
    if (K.telepon) items += '<li><a href="tel:' + esc(String(K.telepon).replace(/[^\d+]/g, "")) + '">' + esc(K.telepon) + "</a></li>";
    if (K.alamat) items += "<li>" + esc(K.alamat) + "</li>";
    if (fs) { fs.innerHTML = items; if (!items && fs.parentNode) fs.parentNode.hidden = true; }
    var cp = d.getElementById("foot-copy");
    if (cp) cp.innerHTML = "&copy; " + new Date().getFullYear() + " " + esc(T(S.footer.hakcipta || S.nama)) + ". Seluruh hak cipta dilindungi.";
  };
})(window);
