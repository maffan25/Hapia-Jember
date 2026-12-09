/* stars.js: partikel emas melayang di latar beranda dan footer (selaras dengan tema terang).
   Ringan: sprite digambar sekali, canvas hanya berjalan saat terlihat, dibatasi 30 gambar per detik,
   dan berhenti saat tab disembunyikan atau jendela ASTA terbuka. */
(function () {
  "use strict";
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var DPR = Math.min(window.devicePixelRatio || 1, 1.25);
  var STEP = 1 / 30;
  var TINT = ["214,176,92", "227,198,127", "196,152,58", "227,198,127", "168,132,47"];
  var sprites = {};

  /* Satu gambar kecil per warna, lalu ditempel (drawImage) berulang-ulang: jauh lebih murah dari arc() per partikel */
  function sprite(c) {
    if (sprites[c]) return sprites[c];
    var s = document.createElement("canvas"), g = s.getContext("2d");
    s.width = s.height = 32;
    var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(" + c + ",1)");
    gr.addColorStop(0.3, "rgba(" + c + ",.55)");
    gr.addColorStop(1, "rgba(" + c + ",0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 32);
    return (sprites[c] = s);
  }

  function Field(host, density) {
    var cv = document.createElement("canvas"), cx = cv.getContext("2d");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block";
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.style.isolation = "isolate";
    host.appendChild(cv);
    var W = 0, H = 0, motes = [], visible = false, last = 0, raf = 0, acc = 0, t = 0;

    function rnd(a, b) { return a + Math.random() * (b - a); }

    function seed() {
      var n = Math.max(18, Math.min(90, Math.round(W * H / density)));
      motes = [];
      for (var i = 0; i < n; i++) {
        var z = Math.random();                              /* 0 jauh ... 1 dekat */
        motes.push({
          x: Math.random() * W, y: Math.random() * H, z: z,
          r: 0.8 + z * 2.2, v: 4 + z * 14,
          ph: Math.random() * 6.28, sp: rnd(0.5, 1.6),
          sprite: sprite(TINT[(Math.random() * TINT.length) | 0]),
          sparkle: z > 0.8
        });
      }
    }

    function size() {
      var r = host.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      seed(); draw(0);
    }

    function draw(dt) {
      cx.clearRect(0, 0, W, H);
      t += dt;
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.x += m.v * dt * 0.5; m.y -= m.v * dt * 0.8;       /* melayang pelan ke kanan atas */
        if (m.x > W + 6) m.x = -6;
        if (m.y < -6) { m.y = H + 6; m.x = Math.random() * W; }
        var a = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(m.ph + t * m.sp));
        var s = m.r * 5;
        cx.globalAlpha = a * (0.45 + m.z * 0.5);
        cx.drawImage(m.sprite, m.x - s / 2, m.y - s / 2, s, s);
        if (m.sparkle) {
          var L = 2 + 3 * a;
          cx.globalAlpha = a * 0.45;
          cx.strokeStyle = "rgb(214,176,92)"; cx.lineWidth = 0.7;
          cx.beginPath();
          cx.moveTo(m.x - L, m.y); cx.lineTo(m.x + L, m.y);
          cx.moveTo(m.x, m.y - L); cx.lineTo(m.x, m.y + L);
          cx.stroke();
        }
      }
      cx.globalAlpha = 1;
    }

    function paused() { var ai = document.getElementById("ai-app"); return document.hidden || (ai && !ai.hidden); }

    function loop(now) {
      raf = 0;
      if (!visible) return;
      if (paused()) { last = 0; raf = requestAnimationFrame(loop); return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      acc += dt;
      if (acc >= STEP) { draw(acc); acc = 0; }
      raf = requestAnimationFrame(loop);
    }

    function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(loop); } }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start(); else stop();
      }, { rootMargin: "80px" }).observe(host);
    } else { visible = true; start(); }

    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        if (Math.abs(host.clientWidth - W) > 1 || Math.abs(host.clientHeight - H) > 1) size();
      }).observe(host);
    }
    window.addEventListener("resize", size, { passive: true });
    size();
  }

  var hero = document.getElementById("beranda"), foot = document.getElementById("kontak");
  if (hero) Field(hero, 9000);
  if (foot) Field(foot, 12000);
})();
