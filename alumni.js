/* alumni.js: buku alumni. Daftar nama dan nomor telepon, dikelompokkan per angkatan (terbaru di atas).
   Data dibaca dari alumni-data.js (window.ALUMNI), diedit lewat admin-alumni.html. */
(function () {
  "use strict";
  var list = document.getElementById("al-list"), qin = document.getElementById("al-q"),
      sum = document.getElementById("al-sum"), empty = document.getElementById("al-empty");
  if (!list) return;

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

  var rows = (window.ALUMNI || []).filter(function (a) { return a && String(a.nama || "").trim(); }).map(function (a) {
    return {
      nama: String(a.nama).trim(),
      telepon: String(a.telepon == null ? "" : a.telepon).trim(),
      angkatan: String(a.angkatan == null ? "" : a.angkatan).trim() || "Lainnya"
    };
  });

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

  var html = keys.map(function (k, gi) {
    var items = groups[k];
    var label = isNaN(+k) ? esc(k) : "Angkatan " + esc(k);
    var body = items.map(function (r, i) {
      var wa = intl(r.telepon);
      var tel = r.telepon
        ? '<a class="al-call" href="tel:' + (wa ? "+" + wa : digits(r.telepon)) + '">' + esc(r.telepon) + '</a>'
        : '<span class="al-none">Belum ada nomor</span>';
      var waLink = wa ? '<a class="al-wa" href="https://wa.me/' + wa + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>' : "";
      return '<tr data-h="' + esc((r.nama + " " + r.telepon).toLowerCase()) + '" data-d="' + (intl(r.telepon) || digits(r.telepon)) + '">' +
        '<td class="no">' + (i + 1) + '</td>' +
        '<td class="nm">' + esc(r.nama) + '</td>' +
        '<td class="tel"><span class="al-tel">' + tel + waLink + '</span></td></tr>';
    }).join("");
    return '<details class="al-yr" data-y="' + esc(k) + '"' + (gi === 0 ? " open" : "") + '>' +
      '<summary><span class="al-yr-t">' + label + '</span><span class="al-cnt">' + items.length + ' alumni</span><i class="al-chev" aria-hidden="true"></i></summary>' +
      '<div class="al-body"><table class="al-tbl"><caption class="sr">Daftar alumni ' + label + '</caption>' +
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
