/* fx.js: cincin logo yang berkilau saat kursor mendekat, dan berputar sekali saat disentuh.
   Ringan: hanya menulis dua variabel CSS (--near dan --ang) dengan satu loop requestAnimationFrame,
   dan berhenti sendiri saat sudah tenang. */
(function () {
  "use strict";
  var stage = document.querySelector(".logo-stage");
  if (!stage) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cx = 0, cy = 0, R = 0;                 /* pusat dan jari-jari medali */
  var mx = 0, my = 0, has = false;           /* posisi penunjuk terakhir */
  var tNear = 0, near = 0, tAng = -60, ang = -60, raf = 0, leaveT = 0;

  function measure() {
    var r = stage.getBoundingClientRect();
    cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width / 2;
  }
  function smooth(t) { return t * t * (3 - 2 * t); }

  function aim() {
    if (!has) { tNear = 0; return; }
    var dx = mx - cx, dy = my - cy, d = Math.sqrt(dx * dx + dy * dy);
    var reach = R * 0.85, edge = Math.max(0, d - R);      /* jarak dari tepi cincin */
    tNear = smooth(1 - Math.min(1, edge / reach));
    tAng = Math.atan2(dy, dx) * 180 / Math.PI + 90;       /* 0deg di atas, searah jarum jam (sesuai conic-gradient) */
  }

  function frame() {
    raf = 0;
    var dA = ((tAng - ang) % 360 + 540) % 360 - 180;      /* selisih sudut terpendek */
    ang += dA * 0.18;
    near += (tNear - near) * 0.14;
    stage.style.setProperty("--near", near.toFixed(3));
    stage.style.setProperty("--ang", ang.toFixed(1) + "deg");
    if (Math.abs(dA) > 0.05 || Math.abs(tNear - near) > 0.002) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") { clearTimeout(leaveT); }
    mx = e.clientX; my = e.clientY; has = true;
    measure(); aim(); kick();
  }, { passive: true });

  function release(e) {
    if (e.pointerType !== "touch") return;
    clearTimeout(leaveT);
    leaveT = setTimeout(function () { has = false; aim(); kick(); }, 900);
  }
  window.addEventListener("pointerup", release, { passive: true });
  window.addEventListener("pointercancel", release, { passive: true });
  document.documentElement.addEventListener("mouseleave", function () { has = false; aim(); kick(); });

  window.addEventListener("scroll", function () { if (has) { measure(); aim(); kick(); } }, { passive: true });
  window.addEventListener("resize", measure, { passive: true });

  /* Sentuh atau klik medali: satu putaran cahaya */
  stage.addEventListener("pointerdown", function () {
    if (reduce) return;
    stage.classList.remove("lap");
    void stage.offsetWidth;
    stage.classList.add("lap");
  });
  stage.addEventListener("animationend", function (e) {
    if (e.animationName === "ringLap") stage.classList.remove("lap");
  });
})();
