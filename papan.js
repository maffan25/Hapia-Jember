/* papan.js: papan acara gaya papan iklan. Membaca agenda dari events.js (window.EVENTS),
   jadi tidak perlu data tambahan. Seksi disembunyikan bila tidak ada agenda mendatang. */
(function () {
  "use strict";
  var sec = document.getElementById("papan"), board = document.getElementById("pbd");
  if (!sec || !board) return;
  if (window.SITUS_ON && !SITUS_ON("kalender")) return;

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DUR = 7;                                /* detik per acara */
  var MON = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var DAY = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function pd(t) { var p = String(t).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }

  var today = new Date(); today.setHours(0, 0, 0, 0);

  var items = (window.EVENTS || []).filter(function (e) { return e && e.date; }).map(function (e) {
    var s = pd(e.date), en = pd(e.end || e.date);
    return { e: e, s: s, en: en };
  }).filter(function (x) {
    return !isNaN(x.s) && !isNaN(x.en) && x.en >= today;      /* belum berakhir */
  }).sort(function (a, b) { return a.s - b.s; }).slice(0, 8);

  if (!items.length) { sec.hidden = true; return; }
  sec.hidden = false;

  function slide(x, i) {
    var e = x.e, s = x.s, en = x.en;
    var live = s <= today && en >= today;
    var df = Math.round((s - today) / 864e5);
    var when = live ? "Sedang berlangsung" : df === 0 ? "Hari ini" : df === 1 ? "Besok" : df + " hari lagi";
    var range = en > s ? s.getDate() + "–" + en.getDate() : String(s.getDate());
    var mon = MON[s.getMonth()] + " " + s.getFullYear();
    var meta = '<dl class="pst-meta">' +
      '<div><dt>Waktu</dt><dd>' + esc(e.time || "Akan diumumkan") + '</dd></div>' +
      '<div><dt>Tempat</dt><dd>' + esc(e.place || "Akan diumumkan") + '</dd></div></dl>';
    return '<article class="pst' + (live ? " live" : "") + (i === 0 ? " on" : "") + '" data-i="' + i + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' dari ' + items.length + '">' +
      '<div class="pst-date" aria-hidden="true"><b>' + range + '</b><span>' + esc(mon) + '</span><small>' + DAY[s.getDay()] + '</small></div>' +
      '<div class="pst-body">' +
        (e.cat ? '<span class="pst-cat">' + esc(e.cat) + '</span>' : '') +
        '<h3>' + esc(e.title) + '</h3>' + meta +
        (e.desc ? '<p class="pst-desc">' + esc(e.desc) + '</p>' : '') +
        '<div class="pst-foot"><span class="pst-count">' + when + '</span><a class="pst-go" href="#kalender">Lihat di kalender</a></div>' +
      '</div></article>';
  }

  var dots = items.map(function (_, i) {
    return '<button type="button" data-k="' + i + '" aria-label="Acara ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '></button>';
  }).join("");

  board.innerHTML =
    '<div class="pbd-stage">' + items.map(slide).join("") + '</div>' +
    '<div class="pbd-ctrl">' +
      '<span class="pbd-bar" aria-hidden="true"></span>' +
      '<button type="button" class="pbd-arr" data-d="-1" aria-label="Acara sebelumnya">&#8249;</button>' +
      '<div class="pbd-dots">' + dots + '</div>' +
      '<button type="button" class="pbd-arr" data-d="1" aria-label="Acara berikutnya">&#8250;</button>' +
    '</div>';

  var cur = 0, N = items.length, N_ONE = N < 2, bar = board.querySelector(".pbd-bar"), slides = board.querySelectorAll(".pst");
  var dotEls = board.querySelectorAll(".pbd-dots button");
  board.style.setProperty("--dur", DUR + "s");

  function show(i) {
    cur = (i + N) % N;
    for (var k = 0; k < N; k++) {
      slides[k].classList.toggle("on", k === cur);
      slides[k].setAttribute("aria-hidden", k === cur ? "false" : "true");
      dotEls[k].setAttribute("aria-current", k === cur ? "true" : "false");
    }
    if (!reduce && !N_ONE) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; board.classList.add("run"); }
  }

  /* Satu acara selesai dipamerkan saat animasi batang kemajuan berakhir; bila kursor di atas, animasinya ikut berhenti */
  bar.addEventListener("animationend", function () { show(cur + 1); });

  board.addEventListener("click", function (e) {
    var a = e.target.closest("[data-d]"), d = e.target.closest("[data-k]");
    if (a) show(cur + (+a.getAttribute("data-d")));
    else if (d) show(+d.getAttribute("data-k"));
  });

  /* Geser (sentuh) atau panah keyboard */
  var sx = null;
  board.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button,a")) return;
    sx = e.clientX;
  }, { passive: true });
  board.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 44) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
  board.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { show(cur + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { show(cur - 1); e.preventDefault(); }
  });

  /* Berhenti saat tidak terlihat (hemat baterai dan tidak mengganggu) */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      board.classList.toggle("paused", !es[0].isIntersecting);
    }, { threshold: 0.2 }).observe(board);
  }

  board.setAttribute("tabindex", "0");
  board.setAttribute("aria-roledescription", "carousel");
  board.setAttribute("aria-label", "Agenda kegiatan mendatang");

  if (!reduce && !N_ONE) board.classList.add("run");
})();
