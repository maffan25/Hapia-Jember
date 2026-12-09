/* corner-data.js: data Corner (corner, menu, event, soal penilaian, pesan penutup, dan PIN).
   Jangan diedit manual. Gunakan admin-corner.html, lalu unduh file ini dan unggah ke GitHub. */
window.CORNER = {
 "soal": [
  {
   "id": "q1",
   "tipe": "bintang",
   "teks": "Kepuasan keseluruhan",
   "wajib": true,
   "utama": true
  },
  {
   "id": "q2",
   "tipe": "bintang",
   "teks": "Materi atau isi acara",
   "wajib": true
  },
  {
   "id": "q3",
   "tipe": "bintang",
   "teks": "Kinerja panitia",
   "wajib": true
  },
  {
   "id": "q4",
   "tipe": "bintang",
   "teks": "Tempat dan fasilitas",
   "wajib": true
  },
  {
   "id": "q5",
   "tipe": "bintang",
   "teks": "Ketepatan waktu",
   "wajib": true
  },
  {
   "id": "q6",
   "tipe": "panjang",
   "teks": "Komentar tentang acara",
   "petunjuk": "Apa kesanmu tentang acara ini?",
   "wajib": false
  },
  {
   "id": "q7",
   "tipe": "panjang",
   "teks": "Kritik dan saran",
   "petunjuk": "Apa yang sebaiknya diperbaiki untuk acara berikutnya?",
   "wajib": false
  }
 ],
 "penutup": {
  "judul": "Terima kasih, {nama}!",
  "pesan": "Kehadiran dan penilaianmu untuk {event} sudah tercatat.\n\nTerima kasih sudah meluangkan waktu. Masukanmu menjadi bahan perbaikan kegiatan berikutnya. Sampai jumpa di acara selanjutnya."
 },
 "bukaHari": 2,
 "pin": {
  "salt": "h4p1a-c0rn3r-2026",
  "hash": "4b0cb731b39255b101de08f1a285a3055ffc104886276d0f0c9ee5a77c19f636",
  "n": 6
 },
 "corner": []
};
