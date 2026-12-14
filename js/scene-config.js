// Konfigurasi adegan 3D tiap halaman buku.
//
// Koordinat halaman (satuan = lebar halaman, pusat halaman = 0,0):
//   x: -0.5 (kiri) .. 0.5 (kanan)
//   y: -0.667 (bawah) .. 0.667 (atas); ilustrasi ada di kira-kira y 0.0 .. 0.62
//   h: tinggi di atas permukaan kertas
// size  : ukuran model (fit "height" = tinggi, "max" = sisi terpanjang)
// heading: arah hadap dalam derajat (0 = menghadap pembaca/bawah halaman)
// clip  : nama klip animasi di dalam file .glb (boleh pakai wildcard *)
// sfx   : file di assets/audio/sfx tanpa ekstensi
// voice : kunci di CERIA_VOICES (kalimat yang diucapkan saat objek disentuh)
// motion: animasi tambahan berbasis kode (bob, peck, swim, flutter, drift, spin, hop, sway)
// cue   : kata kunci narasi; saat kalimat yang mengandung kata ini dibacakan, objek "melompat"

window.CERIA_MODELS = {
  sapi: "./assets/models/sapi.glb",
  ayam: "./assets/models/ayam.glb",
  pohonApel: "./assets/models/pohon-apel.glb",
  apel: "./assets/models/apel.glb",
  burung: "./assets/models/burung.glb",
  awan: "./assets/models/awan.glb",
  ikanMas: "./assets/models/ikan-mas.glb",
  ikanBadut: "./assets/models/ikan-badut.glb",
  kupu: "./assets/models/kupu-kupu.glb",
  sampah: "./assets/models/tempat-sampah.glb",
  pot: "./assets/models/pot-bibit.glb",
  penyiram: "./assets/models/penyiram.glb",
  bunga: "./assets/models/bunga-matahari.glb",
  piala: "./assets/models/piala.glb",
  bintang: "./assets/models/bintang.glb",
  kakek: "./assets/models/kakek.glb",
  rafi: "./assets/models/rafi.glb",
  rumah: "./assets/models/rumah.glb"
};

window.CERIA_SCENES = {
  pembuka: [
    { id: "rumah", model: "rumah", label: "Rumah Kakek", x: 0.22, y: 0.3, h: 0, size: 0.55, fit: "height", heading: -25, sfx: "kilau", voice: "obj_rumah", cue: ["rumah"] },
    { id: "kakek", model: "kakek", label: "Kakek", x: 0.1, y: 0.08, h: 0, size: 0.42, fit: "height", heading: -20, clip: "Idle", voice: "obj_kakek", motion: "sway", cue: ["Kakek"] },
    { id: "rafi", model: "rafi", label: "Rafi", x: -0.2, y: 0.05, h: 0, size: 0.32, fit: "height", heading: 25, clip: "Idle", voice: "obj_rafi", motion: "hop", cue: ["Rafi"] },
    { id: "bunga", model: "bunga", label: "Bunga Matahari", x: -0.38, y: 0.28, h: 0, size: 0.28, fit: "height", heading: 10, sfx: "kilau", voice: "obj_bunga", motion: "sway", cue: ["bunga"] }
  ],
  hal1: [
    { id: "sapi", model: "sapi", label: "Sapi Bella - Moooo!", x: -0.15, y: 0.17, h: 0, size: 0.62, fit: "max", heading: 35, clip: "Idle", tapClip: "Walk", sfx: "sapi", voice: "obj_sapi", cue: ["sapi", "Bella", "susu"] },
    { id: "ayam", model: "ayam", label: "Ayam Jago - Kukuruyuk!", x: 0.25, y: 0.1, h: 0, size: 0.26, fit: "height", heading: -30, sfx: "ayam", voice: "obj_ayam", motion: "peck", cue: ["ayam", "berkokok"] },
    { id: "kakek", model: "kakek", label: "Kakek", x: 0.38, y: 0.32, h: 0, size: 0.36, fit: "height", heading: -35, clip: "Idle", voice: "obj_kakek", motion: "sway" }
  ],
  hal2: [
    { id: "pohon", model: "pohonApel", label: "Pohon Apel", x: -0.24, y: 0.3, h: 0, size: 0.7, fit: "height", heading: 0, sfx: "kilau", voice: "obj_pohon", motion: "sway", cue: ["pohon"] },
    { id: "burung", model: "burung", label: "Burung Pipit - Cuit Cuit!", x: -0.02, y: 0.26, h: 0.5, size: 0.12, fit: "height", heading: -40, clip: "Idle", tapClip: "Walk", sfx: "burung", voice: "obj_burung", motion: "hop", cue: ["burung", "pipit", "berkicau"] },
    { id: "apel", model: "apel", label: "Apel Merah - Kriuk!", x: 0.12, y: 0.06, h: 0.15, size: 0.13, fit: "max", heading: 0, sfx: "apel", voice: "obj_apel", motion: "spin", cue: ["apel", "Kriuk", "manis"] },
    { id: "rafi", model: "rafi", label: "Rafi", x: 0.3, y: 0.06, h: 0, size: 0.32, fit: "height", heading: -25, clip: "Idle", voice: "obj_rafi", motion: "hop" }
  ],
  hal3: [
    { id: "awan", model: "awan", label: "Awan Mendung - Tik Tik Tik!", x: 0.0, y: 0.3, h: 0.5, size: 0.5, fit: "max", heading: 0, sfx: "hujan", voice: "obj_awan", motion: "drift", rain: true, cue: ["awan", "hujan", "byurrr", "gelap"] },
    { id: "bunga", model: "bunga", label: "Bunga Matahari", x: 0.32, y: 0.18, h: 0, size: 0.36, fit: "height", heading: -15, sfx: "kilau", voice: "obj_bunga", motion: "sway", cue: ["tanaman", "Tumbuhan", "daun"] },
    { id: "burung", model: "burung", label: "Burung Pipit Berteduh", x: 0.22, y: 0.08, h: 0, size: 0.12, fit: "height", heading: 30, clip: "Idle", tapClip: "Walk", sfx: "burung", voice: "obj_burung", motion: "hop", cue: ["burung", "pipit", "berteduh"] },
    { id: "kakek", model: "kakek", label: "Kakek", x: -0.28, y: 0.1, h: 0, size: 0.4, fit: "height", heading: 20, clip: "Idle", voice: "obj_kakek", motion: "sway", cue: ["Alam"] }
  ],
  hal4: [
    { id: "ikanMas", model: "ikanMas", label: "Ikan Mas", x: -0.12, y: 0.06, h: 0.03, size: 0.18, fit: "max", heading: 0, clip: "*Swimming_Normal", sfx: "sungai", voice: "obj_ikan", motion: "swim", swimRadius: 0.15, swimSpeed: 0.55, cue: ["ikan", "jernih", "air bersih"] },
    { id: "ikanBadut", model: "ikanBadut", label: "Ikan Kecil", x: -0.12, y: 0.06, h: 0.05, size: 0.13, fit: "max", heading: 0, clip: "*Swimming_Normal", sfx: "sungai", voice: "obj_ikan", motion: "swim", swimRadius: 0.08, swimSpeed: -0.8, cue: ["ikan"] },
    { id: "kupu", model: "kupu", label: "Kupu-kupu Kuning", x: 0.24, y: 0.26, h: 0.16, size: 0.18, fit: "max", heading: 0, clip: "Fly", sfx: "kupu", voice: "obj_kupu", motion: "flutter", cue: ["kupu-kupu", "nektar", "penyerbukan"] },
    { id: "sampah", model: "sampah", label: "Tempat Sampah", x: 0.36, y: 0.02, h: 0, size: 0.2, fit: "height", heading: -20, sfx: "sampah", voice: "obj_sampah", cue: ["sampah", "plastik"] }
  ],
  hal5: [
    { id: "pot", model: "pot", label: "Pot Bibit Tanaman", x: 0.0, y: 0.12, h: 0, size: 0.24, fit: "height", heading: 0, clip: "tick", sfx: "kilau", voice: "obj_pot", grows: true, cue: ["pot", "bibit", "tanaman", "akar"] },
    { id: "penyiram", model: "penyiram", label: "Penyiram Air", x: 0.2, y: 0.2, h: 0.14, size: 0.22, fit: "max", heading: -110, sfx: "siram", voice: "obj_siram", pour: true, cue: ["menyiram", "air"] },
    { id: "bunga", model: "bunga", label: "Bunga Matahari", x: -0.32, y: 0.28, h: 0, size: 0.38, fit: "height", heading: 15, sfx: "kilau", voice: "obj_bunga", motion: "sway", cue: ["matahari"] },
    { id: "rafi", model: "rafi", label: "Rafi", x: -0.2, y: 0.04, h: 0, size: 0.32, fit: "height", heading: 30, clip: "Idle", voice: "obj_rafi", motion: "hop", cue: ["Rafi"] }
  ],
  hal6: [
    { id: "piala", model: "piala", label: "Piala Bintang - Hore!", x: 0.0, y: 0.18, h: 0, size: 0.28, fit: "height", heading: 0, sfx: "piala", voice: "obj_piala", motion: "spin", confetti: true, cue: ["piala", "hadiah", "Hore", "Hebat"] },
    { id: "bintang", model: "bintang", label: "Bintang", x: 0.0, y: 0.18, h: 0.3, size: 0.18, fit: "max", heading: 0, sfx: "kilau", voice: "obj_piala", motion: "spin", cue: ["bintang"] },
    { id: "kakek", model: "kakek", label: "Kakek", x: 0.3, y: 0.14, h: 0, size: 0.42, fit: "height", heading: -35, clip: "Idle", sfx: "tepuk", voice: "obj_kakek", motion: "sway", cue: ["Kakek", "tepuk"] },
    { id: "rafi", model: "rafi", label: "Rafi", x: -0.27, y: 0.1, h: 0, size: 0.32, fit: "height", heading: 35, clip: "Idle", voice: "obj_rafi", motion: "hop", cue: ["Rafi", "Aku"] }
  ]
};

// Efek suara di dalam narasi (baris "sfx") juga menggerakkan objek ini
window.CERIA_SFX_TRIGGERS = {
  sapi: "sapi", ayam: "ayam", apel: "apel", burung: "burung", hujan: "awan",
  sungai: "ikanMas", siram: "penyiram", piala: "piala", tepuk: "kakek"
};
