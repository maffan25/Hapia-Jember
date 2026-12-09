/* luxe.js: umpan balik tekan seketika (saat jari menyentuh, bukan saat dilepas) */
(function () {
  "use strict";
  var SEL = ".btn,.nav a,.cal-nav,.ticker-item,.menu-btn,.link-btn,.day,.unit summary,.chip,.sp-card,.sp-back,.leader,.mbtn,.pd-card,.cf-b,.pn-b,.pf-x,.pf-nav button,.cn-orb";
  var cur = null, t0 = 0, MIN = 110;
  function down(e) {
    if (e.button > 0) return;
    var el = e.target.closest ? e.target.closest(SEL) : null;
    if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
    cur = el; t0 = performance.now();
    el.classList.add("is-down");
    if (e.pointerType === "touch" && navigator.vibrate) { try { navigator.vibrate(6); } catch (x) {} }
  }
  function up() {
    var el = cur; if (!el) return; cur = null;
    var wait = Math.max(0, MIN - (performance.now() - t0));
    setTimeout(function () { el.classList.remove("is-down"); }, wait);
  }
  document.addEventListener("pointerdown", down, { passive: true });
  document.addEventListener("pointerup", up, { passive: true });
  document.addEventListener("pointercancel", up, { passive: true });
  document.addEventListener("dragstart", up, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (e.key !== " " && e.key !== "Enter") return;
    var el = e.target.closest && e.target.closest(SEL); if (el) { el.classList.add("is-down"); setTimeout(function () { el.classList.remove("is-down"); }, MIN); }
  });
})();
