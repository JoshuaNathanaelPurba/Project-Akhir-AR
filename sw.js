// Service worker CERIA-AR: aset inti disimpan saat instalasi, model 3D dan audio
// diunduh di latar belakang supaya buku bisa dipakai tanpa internet setelah kunjungan pertama.
const CACHE_NAME = "ceria-ar-cache-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./favicon.ico",
  "./css/style.css",
  "./js/story-data.js",
  "./js/scene-config.js",
  "./js/audio-manager.js",
  "./js/app.js",
  "./js/vendor/aframe-v1.5.0.min.js",
  "./js/vendor/aframe-extras.min.js",
  "./js/vendor/mindar-image-aframe.prod.js",
  "./assets/markers/targets.mind",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];
const EXTRA_ASSETS = [
  "./assets/models/apel.glb",
  "./assets/models/awan.glb",
  "./assets/models/ayam.glb",
  "./assets/models/bintang.glb",
  "./assets/models/bunga-matahari.glb",
  "./assets/models/burung.glb",
  "./assets/models/ikan-badut.glb",
  "./assets/models/ikan-mas.glb",
  "./assets/models/kakek.glb",
  "./assets/models/kupu-kupu.glb",
  "./assets/models/penyiram.glb",
  "./assets/models/piala.glb",
  "./assets/models/pohon-apel.glb",
  "./assets/models/pot-bibit.glb",
  "./assets/models/rafi.glb",
  "./assets/models/rumah.glb",
  "./assets/models/sapi.glb",
  "./assets/models/tempat-sampah.glb",
  "./assets/audio/sfx/apel.mp3",
  "./assets/audio/sfx/ayam.mp3",
  "./assets/audio/sfx/bgm.mp3",
  "./assets/audio/sfx/burung.mp3",
  "./assets/audio/sfx/hujan.mp3",
  "./assets/audio/sfx/kilau.mp3",
  "./assets/audio/sfx/kupu.mp3",
  "./assets/audio/sfx/piala.mp3",
  "./assets/audio/sfx/sampah.mp3",
  "./assets/audio/sfx/sapi.mp3",
  "./assets/audio/sfx/siram.mp3",
  "./assets/audio/sfx/sungai.mp3",
  "./assets/audio/sfx/tepuk.mp3",
  "./assets/audio/narasi/hal1_00.mp3",
  "./assets/audio/narasi/hal1_02.mp3",
  "./assets/audio/narasi/hal1_03.mp3",
  "./assets/audio/narasi/hal1_04.mp3",
  "./assets/audio/narasi/hal1_05.mp3",
  "./assets/audio/narasi/hal1_06.mp3",
  "./assets/audio/narasi/hal1_07.mp3",
  "./assets/audio/narasi/hal1_09.mp3",
  "./assets/audio/narasi/hal1_10.mp3",
  "./assets/audio/narasi/hal1_11.mp3",
  "./assets/audio/narasi/hal1_12.mp3",
  "./assets/audio/narasi/hal1_13.mp3",
  "./assets/audio/narasi/hal2_00.mp3",
  "./assets/audio/narasi/hal2_01.mp3",
  "./assets/audio/narasi/hal2_02.mp3",
  "./assets/audio/narasi/hal2_03.mp3",
  "./assets/audio/narasi/hal2_04.mp3",
  "./assets/audio/narasi/hal2_05.mp3",
  "./assets/audio/narasi/hal2_06.mp3",
  "./assets/audio/narasi/hal2_07.mp3",
  "./assets/audio/narasi/hal2_09.mp3",
  "./assets/audio/narasi/hal2_10.mp3",
  "./assets/audio/narasi/hal2_12.mp3",
  "./assets/audio/narasi/hal2_13.mp3",
  "./assets/audio/narasi/hal2_14.mp3",
  "./assets/audio/narasi/hal3_00.mp3",
  "./assets/audio/narasi/hal3_01.mp3",
  "./assets/audio/narasi/hal3_02.mp3",
  "./assets/audio/narasi/hal3_03.mp3",
  "./assets/audio/narasi/hal3_05.mp3",
  "./assets/audio/narasi/hal3_06.mp3",
  "./assets/audio/narasi/hal3_07.mp3",
  "./assets/audio/narasi/hal3_08.mp3",
  "./assets/audio/narasi/hal3_09.mp3",
  "./assets/audio/narasi/hal3_10.mp3",
  "./assets/audio/narasi/hal3_11.mp3",
  "./assets/audio/narasi/hal3_12.mp3",
  "./assets/audio/narasi/hal4_00.mp3",
  "./assets/audio/narasi/hal4_02.mp3",
  "./assets/audio/narasi/hal4_03.mp3",
  "./assets/audio/narasi/hal4_04.mp3",
  "./assets/audio/narasi/hal4_05.mp3",
  "./assets/audio/narasi/hal4_06.mp3",
  "./assets/audio/narasi/hal4_07.mp3",
  "./assets/audio/narasi/hal4_08.mp3",
  "./assets/audio/narasi/hal4_09.mp3",
  "./assets/audio/narasi/hal4_10.mp3",
  "./assets/audio/narasi/hal4_11.mp3",
  "./assets/audio/narasi/hal4_12.mp3",
  "./assets/audio/narasi/hal4_13.mp3",
  "./assets/audio/narasi/hal5_00.mp3",
  "./assets/audio/narasi/hal5_01.mp3",
  "./assets/audio/narasi/hal5_02.mp3",
  "./assets/audio/narasi/hal5_03.mp3",
  "./assets/audio/narasi/hal5_05.mp3",
  "./assets/audio/narasi/hal5_06.mp3",
  "./assets/audio/narasi/hal5_07.mp3",
  "./assets/audio/narasi/hal5_08.mp3",
  "./assets/audio/narasi/hal5_09.mp3",
  "./assets/audio/narasi/hal5_10.mp3",
  "./assets/audio/narasi/hal5_11.mp3",
  "./assets/audio/narasi/hal6_00.mp3",
  "./assets/audio/narasi/hal6_01.mp3",
  "./assets/audio/narasi/hal6_03.mp3",
  "./assets/audio/narasi/hal6_04.mp3",
  "./assets/audio/narasi/hal6_05.mp3",
  "./assets/audio/narasi/hal6_06.mp3",
  "./assets/audio/narasi/hal6_07.mp3",
  "./assets/audio/narasi/hal6_08.mp3",
  "./assets/audio/narasi/hal6_10.mp3",
  "./assets/audio/narasi/hal6_11.mp3",
  "./assets/audio/narasi/hal6_12.mp3",
  "./assets/audio/narasi/hal6_13.mp3",
  "./assets/audio/narasi/hal6_14.mp3",
  "./assets/audio/narasi/obj_apel.mp3",
  "./assets/audio/narasi/obj_awan.mp3",
  "./assets/audio/narasi/obj_ayam.mp3",
  "./assets/audio/narasi/obj_bunga.mp3",
  "./assets/audio/narasi/obj_burung.mp3",
  "./assets/audio/narasi/obj_ikan.mp3",
  "./assets/audio/narasi/obj_kakek.mp3",
  "./assets/audio/narasi/obj_kupu.mp3",
  "./assets/audio/narasi/obj_piala.mp3",
  "./assets/audio/narasi/obj_pohon.mp3",
  "./assets/audio/narasi/obj_pot.mp3",
  "./assets/audio/narasi/obj_rafi.mp3",
  "./assets/audio/narasi/obj_rumah.mp3",
  "./assets/audio/narasi/obj_sampah.mp3",
  "./assets/audio/narasi/obj_sapi.mp3",
  "./assets/audio/narasi/obj_siram.mp3",
  "./assets/audio/narasi/pembuka_00.mp3",
  "./assets/audio/narasi/pembuka_01.mp3",
  "./assets/audio/narasi/pembuka_02.mp3",
  "./assets/audio/narasi/pembuka_03.mp3",
  "./assets/audio/narasi/pembuka_04.mp3",
  "./assets/audio/narasi/pembuka_05.mp3",
  "./assets/audio/narasi/pembuka_06.mp3",
  "./assets/audio/narasi/pembuka_07.mp3",
  "./assets/audio/narasi/pembuka_08.mp3",
  "./assets/audio/narasi/sambutan.mp3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(CORE_ASSETS).then(() => {
        // tidak memblokir instalasi; file yang gagal akan diambil lagi saat dipakai
        EXTRA_ASSETS.forEach((url) => cache.add(url).catch(() => {}));
      })
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
