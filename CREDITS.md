# Kredit Aset CERIA-AR

## Model 3D (assets/models)

Semua model adalah model 3D asli (file .glb), bukan bentuk primitif. Beberapa diwarnai ulang agar sesuai cerita
(perubahan dicatat di kolom Perubahan), dan semuanya dioptimalkan dengan glTF-Transform (dedup, weld, prune, resample).

| File | Sumber | Lisensi | Perubahan |
| --- | --- | --- | --- |
| sapi.glb | "Cow" oleh Polyfork, https://polyfork.dev/asset/cow-base | CC BY 4.0 | Bercak cokelat jadi hitam, badan jadi putih (Bella); hanya klip Idle dan Walk |
| ayam.glb | "Village Chicken" oleh Polyfork, https://polyfork.dev/asset/village-chicken-9ba715 | CC BY 4.0 | - |
| burung.glb | "Pigeon" oleh Polyfork, https://polyfork.dev/asset/pigeon-base | CC BY 4.0 | Bulu abu-abu jadi cokelat (burung pipit); klip Idle dan Walk |
| awan.glb | "Low-poly cloud" oleh Polyfork, https://polyfork.dev/asset/towering-cloud-2e00f1 | CC BY 4.0 | Putih jadi kelabu kebiruan (awan mendung) |
| kupu-kupu.glb | "Butterfly" oleh Polyfork, https://polyfork.dev/asset/butterfly-base | CC BY 4.0 | Sayap oranye jadi kuning; klip Fly dan Idle |
| tempat-sampah.glb | "Metal Trash Can" oleh Polyfork, https://polyfork.dev/asset/metal-trash-can-f57043 | CC BY 4.0 | - |
| pot-bibit.glb | "Basil Pot" oleh Polyfork, https://polyfork.dev/asset/basil-pot-125949 | CC BY 4.0 | - |
| penyiram.glb | "Watering Can" oleh Polyfork, https://polyfork.dev/asset/watering-can-b22758 | CC BY 4.0 | - |
| bunga-matahari.glb | "Sunflower" oleh Polyfork, https://polyfork.dev/asset/sunflower-80ce15 | CC BY 4.0 | - |
| kakek.glb | "Farmer" oleh Polyfork, https://polyfork.dev/asset/farmer-304a43 | CC BY 4.0 | Rambut dan janggut jadi putih; klip Idle dan Walk |
| rafi.glb | "Village child" oleh Polyfork, https://polyfork.dev/asset/village-child-bef09e | CC BY 4.0 | Celana hijau jadi biru; klip Idle dan Walk |
| pohon-apel.glb | "Tree_Fruit", Platformer Game Kit oleh Quaternius, https://quaternius.com/packs/ultimateplatformer.html | CC0 1.0 | Warna buah dan daun dicerahkan |
| apel.glb | "Apple_Crop", Ultimate Crops Pack oleh Quaternius, https://quaternius.com/packs/ultimatecrops.html | CC0 1.0 | Warna dicerahkan |
| ikan-mas.glb | "Goldfish", Animated Cute Fish Pack oleh Quaternius, https://quaternius.com/packs/cutefish.html | CC0 1.0 | Hanya klip Swimming_Normal |
| ikan-badut.glb | "Clownfish", Animated Cute Fish Pack oleh Quaternius | CC0 1.0 | Hanya klip Swimming_Normal |
| piala.glb | "Chalice", Ultimate RPG Pack oleh Quaternius, https://quaternius.com/packs/ultimaterpg.html | CC0 1.0 | Warna emas dicerahkan |
| bintang.glb | "Star", Platformer Game Kit oleh Quaternius | CC0 1.0 | Warna emas dicerahkan |
| rumah.glb | "House_1", Medieval Village Pack oleh Quaternius, https://quaternius.com/packs/medievalvillage.html | CC0 1.0 | Atap jadi terakota, dinding krem |

Model Polyfork diambil dari paket npm `pengcut-models-*` (CC BY 4.0). Lisensi CC BY 4.0 mewajibkan atribusi:
cantumkan baris "Model 3D oleh Polyfork (polyfork.dev), CC BY 4.0" di aplikasi atau laporan (sudah ada di layar pembuka).

## Efek suara (assets/audio/sfx)

| File | Sumber | Lisensi |
| --- | --- | --- |
| sapi.mp3 | "cow-moo" oleh DJ WoodZ (turunan "Cow moos" oleh josephsardin, freesound #177253), github.com/DJWoodZ/Animal-Sounds | CC0 1.0 |
| ayam.mp3 | Cuplikan "Medium rooster crowing.ogg" oleh alys, Wikimedia Commons (via github.com/hamidi-dev/opencode-cachebell) | Domain publik |
| burung.mp3 | "bird 1.aif", freesound #10357 (paket suara pengcut-kit) | CC0 1.0 |
| hujan.mp3 | "VC_Rain_01.mp3" freesound #118514 + "Thunder.mp3" freesound #118995 (pengcut-kit) | CC0 1.0 |
| sungai.mp3 | "Tap Water Multiple.aif", freesound #104015 (pengcut-kit) | CC0 1.0 |
| siram.mp3 | "Tap Water Open.aif", freesound #104016 (pengcut-kit) | CC0 1.0 |
| kupu.mp3 | "Magic harp.wav", freesound #246253 (pengcut-kit) | CC0 1.0 |
| kilau.mp3 | "revealed.wav", freesound #119457 (pengcut-kit) | CC0 1.0 |
| sampah.mp3 | "rustle.paper_Tear_1.aif" freesound #10418 + "Magic mallet.wav" freesound #349201 (pengcut-kit) | CC0 1.0 |
| piala.mp3 | "Tada Fanfare G", freesound #397353 (pengcut-kit) | CC0 1.0 |
| tepuk.mp3 | "072510_crowd_applause_03.wav", freesound #102102 (pengcut-kit) | CC0 1.0 |
| apel.mp3 | Disintesis (bunyi renyah "kriuk") untuk proyek ini | Milik proyek |
| bgm.mp3 | Musik kotak musik pentatonik, disintesis untuk proyek ini | Milik proyek |

Semua efek suara dipotong, diberi fade, dan dinormalisasi kenyaringannya (EBU R128) dengan ffmpeg.

## Narasi (assets/audio/narasi)

Dibuat dengan Piper TTS (https://github.com/rhasspy/piper) memakai suara `id_ID-news_tts-medium`
dari rhasspy/piper-voices. Suara Kakek diturunkan nadanya dan suara Rafi dinaikkan nadanya dengan ffmpeg rubberband.
Model card suara ini menulis lisensinya sebagai "See URL" (mengacu ke sumber dataset), jadi periksa ulang ketentuannya
sebelum aplikasi dipakai secara komersial. Untuk penggunaan riset atau pendidikan, cantumkan kredit Piper.

## Pustaka (js/vendor)

- A-Frame 1.5.0, MIT License
- aframe-extras 7.4.0, MIT License
- MindAR 1.2.5, MIT License
