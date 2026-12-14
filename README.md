# CERIA-AR: Petualangan Rafi di Kebun Kakek

WebAR buku cerita interaktif untuk balita, dibangun dengan MindAR (image tracking), A-Frame, dan model 3D glTF asli.
Setiap halaman buku yang dipindai menampilkan tokoh, hewan, dan benda 3D beranimasi, membacakan cerita kalimat demi
kalimat (narator, Kakek, Rafi), dan memutar suara asli saat objek disentuh.

## Menjalankan

Kamera hanya bisa dibuka lewat HTTPS (atau `localhost`).

```bash
npx serve .                      # lalu buka http://localhost:3000 di laptop
cloudflared tunnel --url http://localhost:3000   # atau ngrok, untuk uji di ponsel via HTTPS
```

Untuk produksi, unggah folder ini apa adanya ke GitHub Pages, Netlify, atau Vercel. Semua pustaka sudah ada di
`js/vendor`, jadi aplikasi tidak bergantung CDN, dan service worker menyimpan semua aset agar bisa dipakai offline
setelah kunjungan pertama.

### Mode pratinjau tanpa kamera

Tekan "Pratinjau 3D tanpa kamera" di layar pembuka, atau buka `index.html?pratinjau=7`. Halaman buku ditampilkan
sebagai alas, model 3D, narasi, dan sentuhan bisa diuji di laptop. Pilih halaman lewat tombol di bagian atas.

## Pemetaan target (`assets/markers/targets.mind`)

Urutan ini dibaca langsung dari data pelacakan di dalam `targets.mind`, jadi tidak perlu dikompilasi ulang.

| Target | Gambar marker | Halaman |
| --- | --- | --- |
| 0 | Gemini_Generated_Image_205hl6205hl6205h (6).jpeg | Halaman 6 - Piala Bintang untuk Rafi |
| 1 | Gemini_Generated_Image_205hl6205hl6205h (5).jpeg | Halaman 5 - Kebun yang Harus Dijaga |
| 2 | Gemini_Generated_Image_205hl6205hl6205h (4).jpeg | Halaman 4 - Sungai Kecil yang Jernih |
| 3 | Gemini_Generated_Image_205hl6205hl6205h (3).jpeg | Halaman 3 - Hujan di Kebun |
| 4 | Gemini_Generated_Image_205hl6205hl6205h (2).jpeg | Halaman 2 - Pohon Apel yang Lebat |
| 5 | Gemini_Generated_Image_205hl6205hl6205h (1).jpeg | Halaman 1 - Peternakan Kakek |
| 6 | Gemini_Generated_Image_35abuj35abuj35ab.jpeg | Halaman Pembuka (versi 2) |
| 7 | Gemini_Generated_Image_205hl6205hl6205h.jpeg | Halaman Pembuka (versi 1) |

Jika `targets.mind` dikompilasi ulang dengan urutan berbeda, ubah `CERIA_TARGET_PAGE` di `js/story-data.js`
(dan di `tools/build_story_data.py`).

## Isi setiap halaman

| Halaman | Model 3D | Suara saat disentuh |
| --- | --- | --- |
| Pembuka | Rumah Kakek, Kakek, Rafi, bunga matahari | Sapaan Kakek dan Rafi |
| 1 | Sapi Bella (putih bercak hitam, beranimasi), ayam jago, Kakek | Lenguh sapi, kokok ayam |
| 2 | Pohon apel, apel merah berputar, burung pipit di dahan, Rafi | Bunyi "kriuk", kicau burung |
| 3 | Awan mendung dengan hujan, bunga matahari, burung pipit berteduh, Kakek | Hujan dan guntur |
| 4 | Ikan mas dan ikan kecil berenang melingkar, kupu-kupu kuning terbang, tempat sampah | Gemericik air, denting lembut |
| 5 | Pot bibit (tumbuh saat disiram), penyiram air (menuang air), bunga matahari, Rafi | Siraman air |
| 6 | Piala dengan bintang berputar dan konfeti, Kakek, Rafi | Fanfare dan tepuk tangan |

Narasi otomatis dibacakan saat halaman terdeteksi. Objek yang disebut dalam kalimat ikut bergerak, dan efek suara
di dalam cerita ("Moooo", "Kukuruyuuuk", "Cuit cuit", "byurrr") diputar dari rekaman asli. Jika halaman hilang dari
kamera, narasi dijeda dan dilanjutkan dari kalimat yang sama saat halaman terlihat lagi.

## Struktur

```
index.html                 HUD, scene A-Frame + MindAR
css/style.css
js/story-data.js           teks dan file narasi per halaman (dibuat dari tools/)
js/scene-config.js         posisi, ukuran, animasi, suara, dan kata kunci tiap model per halaman
js/audio-manager.js        Web Audio: narasi, efek suara, musik latar dengan ducking, cadangan Web Speech
js/app.js                  komponen model, gerak, partikel, sentuhan, pengendali narasi, mode pratinjau
js/vendor/                 A-Frame 1.5.0, aframe-extras 7.4.0, MindAR 1.2.5
assets/models/             18 model .glb
assets/audio/narasi/       100 kalimat narasi .mp3
assets/audio/sfx/          efek suara dan musik latar
assets/markers/            gambar halaman (untuk dicetak), targets.mind, pratinjau/
tools/                     skrip pembuat narasi (Piper TTS)
```

## Mengatur adegan

Semua penempatan ada di `js/scene-config.js`. Koordinat memakai satuan lebar halaman: `x` dari -0.5 (kiri) sampai 0.5
(kanan), `y` dari -0.667 (bawah) sampai 0.667 (atas), `h` adalah tinggi di atas kertas. `size` adalah tinggi model
(`fit: "height"`) atau sisi terpanjang (`fit: "max"`); skala dihitung otomatis dari ukuran asli model.

## Mengubah teks cerita

Edit `tools/story_script.json`, lalu buat ulang suara dan data cerita:

```bash
pip install piper-tts
python3 tools/make_voice.py tools/story_script.json assets/audio/narasi tools/meta.json /path/id_ID-news_tts-medium.onnx
python3 tools/build_story_data.py tools/meta.json js/story-data.js
```

Kredit dan lisensi semua aset ada di `CREDITS.md`.
