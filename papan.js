/* papan.js: papan poster kegiatan. Membaca agenda dari events.js (window.EVENTS).
   Yang ditampilkan hanya kegiatan yang punya poster/flyer hasil unggahan admin (kolom "poster").
   Seksi disembunyikan bila tidak ada poster untuk kegiatan mendatang. */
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

  function okImg(u) { return typeof u === "string" && /^(data:image\/(png|jpe?g|webp|gif);base64,|https?:\/\/|[\w./-]+\.(png|jpe?g|webp|gif)(\?.*)?$)/i.test(u); }

  var items = (window.EVENTS || []).filter(function (e) { return e && e.date && okImg(e.poster); }).map(function (e) {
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
    return '<article class="pst pst-img' + (live ? " live" : "") + (i === 0 ? " on" : "") + '" data-i="' + i + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' dari ' + items.length + '">' +
      '<figure class="pst-fly">' +
        '<button type="button" class="pst-zoom" data-zoom="' + i + '" aria-label="Perbesar poster ' + esc(e.title) + '">' +
          '<img src="' + esc(e.poster) + '" alt="Poster kegiatan: ' + esc(e.title) + '" decoding="async"' + (i === 0 ? "" : ' loading="lazy"') + '>' +
          '<span class="pst-lens" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg></span>' +
        '</button>' +
        '<span class="pst-chip' + (live ? " live" : "") + '">' + when + '</span>' +
      '</figure>' +
      '<div class="pst-body">' +
        '<div class="pst-when" aria-hidden="true"><b>' + range + '</b><span>' + esc(mon) + '</span><small>' + DAY[s.getDay()] + '</small></div>' +
        (e.cat ? '<span class="pst-cat">' + esc(e.cat) + '</span>' : '') +
        '<h3>' + esc(e.title) + '</h3>' + meta +
        (e.desc ? '<p class="pst-desc">' + esc(e.desc) + '</p>' : '') +
        '<div class="pst-foot"><a class="pst-go" href="#kalender">Lihat di kalender</a></div>' +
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

  /* Poster diperbesar: lapisan layar penuh, Esc atau ketuk di mana saja untuk menutup */
  var lb = null, lbFrom = null;
  function closeZoom() {
    if (!lb) return;
    document.removeEventListener("keydown", lbKey, true);
    lb.classList.remove("on");
    var el = lb; lb = null; board.classList.remove("hold");
    document.documentElement.classList.remove("fly-lock");
    setTimeout(function () { el.remove(); }, reduce ? 0 : 220);
    if (lbFrom && lbFrom.focus) { try { lbFrom.focus({ preventScroll: true }); } catch (x) {} }
  }
  function lbKey(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeZoom(); } else if (e.key === "Tab") { e.preventDefault(); } }
  function openZoom(i, from) {
    if (lb) return;
    var x = items[i]; if (!x) return;
    lbFrom = from; board.classList.add("hold");
    lb = document.createElement("div");
    lb.className = "fly-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Poster " + x.e.title);
    lb.innerHTML = '<button type="button" class="fly-x" aria-label="Tutup poster">&times;</button><img src="' + esc(x.e.poster) + '" alt="Poster kegiatan: ' + esc(x.e.title) + '"><p class="fly-cap">' + esc(x.e.title) + '</p>';
    lb.addEventListener("click", closeZoom);
    document.body.appendChild(lb);
    document.documentElement.classList.add("fly-lock");
    document.addEventListener("keydown", lbKey, true);
    void lb.offsetWidth; lb.classList.add("on");
    try { lb.querySelector(".fly-x").focus({ preventScroll: true }); } catch (x2) {}
  }

  board.addEventListener("click", function (e) {
    var z = e.target.closest("[data-zoom]");
    if (z) { if (!swiped) openZoom(+z.getAttribute("data-zoom"), z); return; }
    var a = e.target.closest("[data-d]"), d = e.target.closest("[data-k]");
    if (a) show(cur + (+a.getAttribute("data-d")));
    else if (d) show(+d.getAttribute("data-k"));
  });

  /* Geser (sentuh) atau panah keyboard */
  var sx = null, swiped = false;
  board.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".pbd-ctrl,a")) return;
    sx = e.clientX;
  }, { passive: true });
  board.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 44) { swiped = true; setTimeout(function () { swiped = false; }, 350); show(cur + (dx < 0 ? 1 : -1)); }
  }, { passive: true });
  board.addEventListener("pointercancel", function () { sx = null; }, { passive: true });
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
  board.setAttribute("aria-label", "Poster kegiatan mendatang");

  if (!reduce && !N_ONE) board.classList.add("run");
})();
