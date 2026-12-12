/* admin-embed.js: dipasang di setiap halaman admin-*.html.
   Bila halaman dibuka di dalam Pusat Admin (admin.html), judul dan tombol "Menu admin" disembunyikan
   karena Pusat Admin sudah menampilkannya. Dibuka sendiri, halaman tampil seperti biasa. */
(function () {
  "use strict";
  /* atribut hidden harus selalu menyembunyikan, walau CSS halaman memberi display lain (mis. banner draf) */
  var hs = document.createElement("style");
  hs.textContent = "[hidden]{display:none!important}";
  (document.head || document.documentElement).appendChild(hs);
  var emb = false;
  try { emb = window.parent !== window || /[?&]embed/.test(location.search); } catch (e) { emb = true; }
  if (!emb) return;
  document.documentElement.className += " embed";
  var st = document.createElement("style");
  st.textContent =
    "html.embed header{display:none!important}" +
    "html.embed #adm header{display:block!important;padding:14px 0!important}" +
    "html.embed #adm header .menu-admin,html.embed #adm header br{display:none!important}" +
    "html.embed body{padding-top:0!important}" +
    "html.embed .menu-admin{display:none!important}";
  (document.head || document.documentElement).appendChild(st);
})();
