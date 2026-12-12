/* alumni.js: buku alumni. Sampul dulu; setelah dibuka muncul daftar nama dan telepon per angkatan (terbaru di atas).
   Data dibaca dari alumni-data.js (window.ALUMNI dan window.ALUMNI_ANGKATAN), diedit lewat admin-alumni.html. */
(function () {
  "use strict";
  var list = document.getElementById("al-list"), qin = document.getElementById("al-q"),
      sum = document.getElementById("al-sum"), empty = document.getElementById("al-empty"),
      book = document.getElementById("al-book"), cover = document.getElementById("al-cover"),
      ik = document.getElementById("al-ik"), btn = document.getElementById("al-open"), closeB = document.getElementById("al-close");
  if (!list) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function digits(t) { return String(t == null ? "" : t).replace(/\D/g, ""); }
  /* Nomor Indonesia: 08xx menjadi 628xx untuk tautan WhatsApp dan telepon */
  function intl(t) {
    var d = digits(t);
    if (!d) return "";
    if (d.indexOf("0") === 0) d = "62" + d.slice(1);
    else if (d.indexOf("62") !== 0) d = "62" + d;
    return d.length >= 10 ? d : "";
  }
  /* Angka jadi huruf: 12 -> "Dua Belas" */
  var S = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  function t(n) {
    if (n < 12) return S[n];
    if (n < 20) return t(n - 10) + " belas";
    if (n < 100) return t(Math.floor(n / 10)) + " puluh" + (n % 10 ? " " + t(n % 10) : "");
    if (n < 200) return "seratus" + (n % 100 ? " " + t(n % 100) : "");
    if (n < 1000) return t(Math.floor(n / 100)) + " ratus" + (n % 100 ? " " + t(n % 100) : "");
    if (n < 2000) return "seribu" + (n % 1000 ? " " + t(n % 1000) : "");
    if (n < 1e6) return t(Math.floor(n / 1000)) + " ribu" + (n % 1000 ? " " + t(n % 1000) : "");
    return String(n);
  }
  function words(k) {
    if (!/^\d{1,6}$/.test(k) || +k === 0) return "";
    return t(+k).replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  var WAI = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.5A9.95 9.95 0 1 0 12.04 2Zm0 18.1c-1.5 0-2.95-.4-4.2-1.15l-.3-.18-3.08.9.92-3-.2-.31A8.1 8.1 0 1 1 12.04 20.1Zm4.45-6.06c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.5.58.18 1.1.16 1.51.1.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z"/></svg>';
  var NAMES = window.ALUMNI_ANGKATAN || {};
  /* Nama angkatan: nama buatan pengelola bila ada, kalau tidak ejaan hurufnya */
  function nameOf(k) { var n = String(NAMES[k] == null ? "" : NAMES[k]).trim(); return n || words(k); }

  var rows = (window.ALUMNI || []).filter(function (a) { return a && String(a.nama || "").trim(); }).map(function (a) {
    return {
      nama: String(a.nama).trim(),
      telepon: String(a.telepon == null ? "" : a.telepon).trim(),
      angkatan: String(a.angkatan == null ? "" : a.angkatan).trim() || "Lainnya"
    };
  });

  /* ---------- sampul: buka / tutup ---------- */
  var busy = false;
  function openBook() {
    if (busy || !book.hidden) return; busy = true;
    ik.classList.add("open");
    setTimeout(function () {
      cover.hidden = true; book.hidden = false; busy = false;
      var hd = document.querySelector(".site-header"), y = book.getBoundingClientRect().top + window.pageYOffset - (hd ? hd.offsetHeight : 0) - 16;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
      try { closeB.focus({ preventScroll: true }); } catch (x) {}
    }, reduce ? 0 : 950);
  }
  function closeBook() {
    book.hidden = true; cover.hidden = false; ik.classList.remove("open");
    var hd = document.querySelector(".site-header"), y = cover.getBoundingClientRect().top + window.pageYOffset - (hd ? hd.offsetHeight : 0) - 90;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
    try { btn.focus({ preventScroll: true }); } catch (x) {}
  }
  btn.addEventListener("click", openBook);
  ik.addEventListener("click", openBook);
  ik.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBook(); } });
  closeB.addEventListener("click", closeBook);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !book.hidden && !e.defaultPrevented && !document.querySelector("#ai-app:not([hidden])")) closeBook(); });

  if (!rows.length) { empty.hidden = false; qin.disabled = true; sum.textContent = ""; return; }

  var groups = {};
  rows.forEach(function (r) { (groups[r.angkatan] = groups[r.angkatan] || []).push(r); });
  var keys = Object.keys(groups).sort(function (a, b) {
    var na = +a, nb = +b;
    if (!isNaN(na) && !isNaN(nb)) return nb - na;
    if (!isNaN(na)) return -1;
    if (!isNaN(nb)) return 1;
    return a.localeCompare(b, "id");
  });
  keys.forEach(function (k) { groups[k].sort(function (x, y) { return x.nama.localeCompare(y.nama, "id"); }); });

  /* Daftar isi di sampul: empat angkatan teratas */
  document.getElementById("al-ik-n").textContent = keys.length;
  document.getElementById("al-ik-list").innerHTML = keys.slice(0, 4).map(function (k) {
    var cn = String(NAMES[k] == null ? "" : NAMES[k]).trim(), lab = isNaN(+k) ? k : (cn && cn.length <= 14 ? cn : "Angkatan " + k);
    return "<li><span>" + esc(lab) + "</span><b>" + groups[k].length + "</b></li>";
  }).join("");

  var html = keys.map(function (k, gi) {
    var items = groups[k], numeric = !isNaN(+k), nm = numeric ? nameOf(k) : "";
    var label = numeric ? "Angkatan " + esc(k) : esc(k);
    var body = items.map(function (r, i) {
      var wa = intl(r.telepon), tel;
      /* Nomor itu sendiri adalah tautan: ketuk langsung membuka chat WhatsApp */
      if (wa) tel = '<a class="al-wa" href="https://wa.me/' + wa + '" target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp ' + esc(r.nama) + ', ' + esc(r.telepon) + '">' + WAI + '<span>' + esc(r.telepon) + '</span></a>';
      else if (r.telepon) tel = '<span class="al-call">' + esc(r.telepon) + '</span>';
      else tel = '<span class="al-none">Belum ada nomor</span>';
      return '<tr data-h="' + esc((r.nama + " " + r.telepon + " " + k + " " + nm).toLowerCase()) + '" data-d="' + (intl(r.telepon) || digits(r.telepon)) + '">' +
        '<td class="no">' + (i + 1) + '</td>' +
        '<td class="nm">' + esc(r.nama) + '</td>' +
        '<td class="tel"><span class="al-tel">' + tel + '</span></td></tr>';
    }).join("");
    return '<details class="al-yr" data-y="' + esc(k) + '"' + (gi === 0 ? " open" : "") + '>' +
      '<summary><span class="al-yr-t">' + label + (nm ? '<em class="al-yr-n">' + esc(nm) + '</em>' : "") + '</span><span class="al-cnt">' + items.length + ' alumni</span><i class="al-chev" aria-hidden="true"></i></summary>' +
      '<div class="al-body"><table class="al-tbl"><caption class="sr">Daftar alumni ' + label + (nm ? " " + esc(nm) : "") + '</caption>' +
      '<thead><tr><th scope="col">No</th><th scope="col">Nama</th><th scope="col">Telepon</th></tr></thead>' +
      '<tbody>' + body + '</tbody></table></div></details>';
  }).join("");

  list.innerHTML = html;
  var blocks = list.querySelectorAll(".al-yr");

  function apply() {
    var ql = qin.value.trim().toLowerCase(), qd = digits(ql), qd0 = qd.indexOf("0") === 0 ? "62" + qd.slice(1) : qd, shown = 0;
    [].forEach.call(blocks, function (d) {
      var n = 0;
      [].forEach.call(d.querySelectorAll("tbody tr"), function (tr) {
        var ok = !ql || tr.getAttribute("data-h").indexOf(ql) > -1 || (qd && (tr.getAttribute("data-d").indexOf(qd) > -1 || tr.getAttribute("data-d").indexOf(qd0) > -1));
        tr.hidden = !ok;
        if (ok) n++;
      });
      d.hidden = n === 0;
      if (ql && n) d.open = true;
      shown += n;
    });
    sum.textContent = ql
      ? "Menampilkan " + shown + " dari " + rows.length + " alumni"
      : rows.length + " alumni dari " + keys.length + " angkatan";
    empty.hidden = shown > 0;
    if (shown === 0) empty.textContent = "Tidak ada alumni yang cocok dengan pencarian.";
  }

  qin.addEventListener("input", apply);
  apply();
})();
