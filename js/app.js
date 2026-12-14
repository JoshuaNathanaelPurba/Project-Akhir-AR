/* CERIA-AR: Petualangan Rafi di Kebun Kakek
 * - MindAR image tracking (8 target, lihat CERIA_TARGET_PAGE)
 * - Model 3D .glb asli (tanpa primitif), auto-skala, animasi klip + gerak kode
 * - Narasi per kalimat (Piper TTS), efek suara objek, musik latar dengan ducking
 * - Mode pratinjau tanpa kamera: tambahkan ?pratinjau=1 di URL atau tekan tombol "Pratinjau 3D"
 */
THREE.Cache.enabled = true; // model yang dipakai di beberapa halaman cukup diunduh sekali

const STAGE_TILT = 72; // model berdiri tegak di atas kertas
const deg = THREE.MathUtils.degToRad;

/* ---------- 1. Model glTF dengan auto-skala ---------- */
AFRAME.registerComponent("ceria-model", {
  schema: {
    src: { type: "string" },
    size: { type: "number", default: 0.2 },
    fit: { type: "string", default: "height" },
    clip: { type: "string", default: "" }
  },
  init() {
    const inner = document.createElement("a-entity");
    inner.setAttribute("gltf-model", this.data.src);
    this.el.appendChild(inner);
    this.inner = inner;
    inner.addEventListener("model-loaded", () => this.fit());
    inner.addEventListener("model-error", (e) => console.warn("Model gagal dimuat:", this.data.src, e.detail));
  },
  fit() {
    const model = this.inner.getObject3D("mesh");
    if (!model) return;
    model.traverse((o) => {
      if (o.isMesh) {
        o.frustumCulled = false; // mesh beranimasi tidak hilang di tepi layar
        if (o.material) o.material.side = THREE.FrontSide;
      }
    });
    this.inner.object3D.position.set(0, 0, 0);
    this.inner.object3D.scale.set(1, 1, 1);
    // Kotak pembatas diukur saat model dilepas sementara dari hierarki adegan, sehingga
    // tidak terpengaruh matriks target MindAR (yang masih nol sebelum halaman terdeteksi)
    // maupun rotasi panggung. Vertex dihitung per titik termasuk pose skinning.
    const parent = model.parent;
    parent.remove(model);
    model.updateMatrixWorld(true); // tanpa induk: matrixWorld = transformasi relatif terhadap inner
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    model.traverse((o) => {
      const pos = o.isMesh && o.geometry && o.geometry.attributes.position;
      if (!pos) return;
      const step = Math.max(1, Math.floor(pos.count / 3000));
      for (let i = 0; i < pos.count; i += step) {
        if (o.getVertexPosition) o.getVertexPosition(i, v);
        else v.fromBufferAttribute(pos, i);
        box.expandByPoint(v.applyMatrix4(o.matrixWorld));
      }
    });
    parent.add(model);
    if (box.isEmpty()) box.set(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5));
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const ref = this.data.fit === "max" ? Math.max(size.x, size.y, size.z) : size.y;
    const s = ref > 0 ? this.data.size / ref : 1;
    this.inner.object3D.scale.setScalar(s);
    this.inner.object3D.position.set(-center.x * s, -box.min.y * s, -center.z * s);
    this.radius = Math.max(size.x, size.y, size.z) * s * 0.5;
    this.centerY = size.y * s * 0.5;
    if (this.data.clip) this.playClip(this.data.clip);
    this.el.emit("ceria-loaded");
  },
  playClip(clip, once = false) {
    this.inner.setAttribute("animation-mixer", {
      clip,
      loop: once ? "once" : "repeat",
      clampWhenFinished: false,
      crossFadeDuration: 0.35
    });
  },
  playOnceThenBack(clip, back, ms) {
    this.playClip(clip);
    clearTimeout(this._backTimer);
    this._backTimer = setTimeout(() => this.playClip(back), ms);
  }
});

/* ---------- 2. Gerak berbasis kode (motion) ---------- */
AFRAME.registerComponent("ceria-motion", {
  schema: {
    type: { type: "string", default: "" },
    radius: { type: "number", default: 0.1 },
    speed: { type: "number", default: 0.6 },
    phase: { type: "number", default: 0 }
  },
  init() {
    this.t = this.data.phase;
    this.boost = 0;
  },
  excite(sec = 1.5) {
    this.boost = Math.max(this.boost, sec);
  },
  tick(time, dt) {
    if (!this.data.type) return;
    const d = Math.min(dt, 50) / 1000;
    const k = this.boost > 0 ? 2.2 : 1;
    this.boost = Math.max(0, this.boost - d);
    this.t += d * k;
    const t = this.t;
    const o = this.el.object3D;
    switch (this.data.type) {
      case "sway":
        o.rotation.z = Math.sin(t * 1.4) * deg(2.5) * k;
        break;
      case "hop": {
        const p = (t % 2.4) / 2.4;
        o.position.y = p < 0.18 ? Math.sin((p / 0.18) * Math.PI) * 0.025 * k : 0;
        break;
      }
      case "peck": {
        const p = (t % 2.2) / 2.2;
        o.rotation.x = p > 0.7 ? Math.sin(((p - 0.7) / 0.3) * Math.PI) * deg(28) : 0;
        o.rotation.y = Math.sin(t * 0.6) * deg(18);
        break;
      }
      case "spin":
        o.rotation.y += d * 1.2 * k;
        o.position.y = Math.sin(t * 2) * 0.012;
        break;
      case "drift":
        o.position.x = Math.sin(t * 0.35) * 0.06;
        o.position.y = Math.sin(t * 0.8) * 0.012;
        break;
      case "swim": {
        const a = t * this.data.speed;
        const r = this.data.radius;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r * 0.7;
        const dx = -Math.sin(a) * r * Math.sign(this.data.speed);
        const dz = Math.cos(a) * r * 0.7 * Math.sign(this.data.speed);
        o.position.set(x, Math.sin(t * 2.3) * 0.006, z);
        o.rotation.y = Math.atan2(dx, dz);
        break;
      }
      case "flutter": {
        const a = t * 0.7;
        const x = Math.sin(a) * 0.1;
        const z = Math.sin(a * 2) * 0.05;
        const dx = Math.cos(a) * 0.1;
        const dz = Math.cos(a * 2) * 0.1;
        o.position.set(x, Math.sin(t * 3.1) * 0.03 + 0.02, z);
        o.rotation.y = Math.atan2(dx, dz);
        break;
      }
      default:
        break;
    }
  }
});

/* ---------- 3. Efek partikel: hujan, konfeti/kilau, siraman air ---------- */
AFRAME.registerComponent("ceria-rain", {
  schema: { height: { type: "number", default: 0.4 }, spread: { type: "number", default: 0.17 } },
  init() {
    this.count = 140;
    const pos = new Float32Array(this.count * 6);
    this.drops = [];
    for (let i = 0; i < this.count; i++) this.drops.push(this.newDrop(true));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.85 });
    this.lines = new THREE.LineSegments(geo, mat);
    this.lines.frustumCulled = false;
    this.el.object3D.add(this.lines);
    this.intensity = 0.35;
  },
  newDrop(randomY) {
    const s = this.data.spread;
    return {
      x: (Math.random() - 0.5) * 2 * s,
      z: (Math.random() - 0.5) * 1.2 * s,
      y: randomY ? -Math.random() * this.data.height : 0,
      v: 0.5 + Math.random() * 0.4,
      on: Math.random()
    };
  },
  pour(sec = 5) {
    this.heavyUntil = performance.now() + sec * 1000;
  },
  tick(t, dt) {
    const d = Math.min(dt, 50) / 1000;
    const heavy = this.heavyUntil && performance.now() < this.heavyUntil;
    this.intensity += ((heavy ? 1 : 0.3) - this.intensity) * Math.min(1, d * 2);
    const arr = this.lines.geometry.attributes.position.array;
    const H = this.data.height;
    this.drops.forEach((p, i) => {
      p.y -= p.v * d * (heavy ? 1.4 : 1);
      if (p.y < -H) Object.assign(p, this.newDrop(false));
      const visible = p.on < this.intensity;
      const len = visible ? 0.03 : 0;
      arr.set([p.x, p.y, p.z, p.x, p.y - len, p.z], i * 6);
    });
    this.lines.geometry.attributes.position.needsUpdate = true;
  }
});

function burst(parentObj, opts = {}) {
  const n = opts.count || 40;
  const colors = opts.colors || [0xffeb3b, 0xff5252, 0x40c4ff, 0x69f0ae, 0xffab40, 0xe040fb];
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const vel = [];
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    pos.set([opts.x || 0, opts.y || 0.1, opts.z || 0], i * 3);
    c.setHex(colors[i % colors.length]);
    col.set([c.r, c.g, c.b], i * 3);
    const a = Math.random() * Math.PI * 2;
    const sp = (opts.speed || 0.35) * (0.5 + Math.random());
    vel.push(opts.dir
      ? new THREE.Vector3(opts.dir.x + (Math.random() - 0.5) * 0.05, opts.dir.y, opts.dir.z + (Math.random() - 0.5) * 0.05)
      : new THREE.Vector3(Math.cos(a) * sp * 0.6, sp * 1.2, Math.sin(a) * sp * 0.6));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  // ukuran titik tidak ikut skala objek induk, jadi dikalikan skala dunia (MindAR memakai skala ~1752)
  const ws = new THREE.Vector3();
  parentObj.getWorldScale(ws);
  const mat = new THREE.PointsMaterial({ size: (opts.size || 0.018) * Math.max(1e-6, ws.x), vertexColors: true, transparent: true, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  parentObj.add(pts);
  const life = opts.life || 1.4;
  const gravity = opts.gravity == null ? -0.9 : opts.gravity;
  let age = 0;
  let last = performance.now();
  (function step(now) {
    const d = Math.min(0.05, (now - last) / 1000);
    last = now;
    age += d;
    for (let i = 0; i < n; i++) {
      vel[i].y += gravity * d;
      pos[i * 3] += vel[i].x * d;
      pos[i * 3 + 1] += vel[i].y * d;
      pos[i * 3 + 2] += vel[i].z * d;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, 1 - age / life);
    if (age < life) requestAnimationFrame(step);
    else { parentObj.remove(pts); geo.dispose(); mat.dispose(); }
  })(last);
}

/* ---------- 4. Membangun adegan tiap target ---------- */
const objectsByTarget = {}; // targetIndex -> [{cfg, el, motionEl, modelComp}]

function buildScenes() {
  const scene = document.getElementById("ar-scene");
  Object.entries(window.CERIA_TARGET_PAGE).forEach(([idx, pageId]) => {
    const target = document.createElement("a-entity");
    target.setAttribute("id", `target-${idx}`);
    target.setAttribute("mindar-image-target", `targetIndex: ${idx}`);
    const stage = document.createElement("a-entity");
    stage.setAttribute("rotation", `${STAGE_TILT} 0 0`);
    target.appendChild(stage);
    objectsByTarget[idx] = [];
    (window.CERIA_SCENES[pageId] || []).forEach((cfg, i) => {
      const el = document.createElement("a-entity");
      el.setAttribute("position", `${cfg.x} ${cfg.h || 0} ${-cfg.y}`);
      el.classList.add("clickable");
      const motionEl = document.createElement("a-entity");
      if (cfg.motion) {
        motionEl.setAttribute("ceria-motion", {
          type: cfg.motion,
          radius: cfg.swimRadius || 0.1,
          speed: cfg.swimSpeed || 0.6,
          phase: i * 1.7 + Number(idx)
        });
      }
      const headingEl = document.createElement("a-entity");
      headingEl.setAttribute("rotation", `0 ${cfg.heading || 0} 0`);
      const modelEl = document.createElement("a-entity");
      modelEl.setAttribute("ceria-model", {
        src: window.CERIA_MODELS[cfg.model],
        size: cfg.size,
        fit: cfg.fit || "height",
        clip: cfg.clip || ""
      });
      headingEl.appendChild(modelEl);
      motionEl.appendChild(headingEl);
      el.appendChild(motionEl);
      if (cfg.rain) {
        const rainEl = document.createElement("a-entity");
        rainEl.setAttribute("ceria-rain", { height: (cfg.h || 0.4) - 0.01, spread: cfg.size * 0.42 });
        rainEl.setAttribute("position", "0 0.02 0");
        el.appendChild(rainEl);
      }
      stage.appendChild(el);
      objectsByTarget[idx].push({ cfg, el, motionEl, headingEl, modelEl, baseScale: 1, targetIdx: idx });
    });
    scene.appendChild(target);
  });
}

function objectReact(o, opts = {}) {
  const { cfg, el, motionEl, modelEl } = o;
  // efek lompat (skala) supaya anak tahu objeknya tersentuh
  el.removeAttribute("animation__tap");
  el.setAttribute("animation__tap", {
    property: "scale",
    from: `${o.baseScale} ${o.baseScale} ${o.baseScale}`,
    to: `${o.baseScale * 1.25} ${o.baseScale * 1.25} ${o.baseScale * 1.25}`,
    dir: "alternate",
    dur: 220,
    loop: 1,
    easing: "easeOutQuad"
  });
  const motion = motionEl.components["ceria-motion"];
  if (motion) motion.excite(2.5);
  const mc = modelEl.components["ceria-model"];
  if (cfg.tapClip && mc) mc.playOnceThenBack(cfg.tapClip, cfg.clip || "Idle", 2400);
  if (cfg.rain) {
    const rain = el.querySelector("[ceria-rain]");
    if (rain && rain.components["ceria-rain"]) rain.components["ceria-rain"].pour(6);
  }
  if (cfg.pour) pourWater(o);
  if (opts.sparkle !== false) {
    const h = (mc && mc.centerY) || 0.05;
    if (cfg.confetti) burst(el.object3D, { count: 70, y: h * 1.6, speed: 0.45, size: 0.022, life: 1.8 });
    else burst(el.object3D, { count: 16, y: h * 1.2, speed: 0.22, size: 0.014, life: 0.9, colors: [0xfff59d, 0xffffff, 0xffe082] });
  }
}

function pourWater(o) {
  const { el, headingEl } = o;
  headingEl.removeAttribute("animation__pour");
  headingEl.setAttribute("animation__pour", {
    property: "object3D.rotation.z",
    from: 0,
    to: deg(-38),
    dir: "alternate",
    loop: 1,
    dur: 900,
    easing: "easeInOutQuad"
  });
  // air jatuh dari corong ke arah pot
  const list = objectsByTarget[o.targetIdx] || [];
  const pot = list.find((x) => x.cfg.grows);
  setTimeout(() => {
    for (let k = 0; k < 4; k++) {
      setTimeout(() => {
        const dir = pot
          ? new THREE.Vector3().subVectors(pot.el.object3D.position, el.object3D.position).multiplyScalar(1.4)
          : new THREE.Vector3(-0.2, 0, 0);
        burst(el.object3D, { count: 14, y: 0.08, x: -0.04, dir: new THREE.Vector3(dir.x, 0.05, dir.z), gravity: -1.2, size: 0.012, life: 0.8, colors: [0x81d4fa, 0x4fc3f7, 0xe1f5fe] });
      }, k * 180);
    }
  }, 350);
  if (pot) setTimeout(() => growPlant(pot), 1300);
}

function growPlant(pot) {
  pot.growth = Math.min((pot.growth || 0) + 1, 3);
  const s = 1 + pot.growth * 0.15;
  pot.el.removeAttribute("animation__grow");
  pot.el.setAttribute("animation__grow", {
    property: "scale",
    to: `${s} ${s} ${s}`,
    dur: 900,
    easing: "easeOutElastic"
  });
  pot.baseScale = s;
  burst(pot.el.object3D, { count: 20, y: 0.15, speed: 0.2, size: 0.014, life: 1.0, colors: [0xa5d6a7, 0xfff59d, 0xffffff] });
}

/* ---------- 5. Deteksi sentuhan yang ramah balita ---------- */
// Proyeksi pusat tiap objek ke layar; objek terdekat dalam radius tertentu dianggap tersentuh.
function pickObject(clientX, clientY, targetIdx) {
  const list = objectsByTarget[targetIdx];
  const sceneEl = document.getElementById("ar-scene");
  const cam = sceneEl.camera;
  if (!list || !cam) return null;
  const rect = sceneEl.canvas.getBoundingClientRect();
  let best = null;
  let bestD = Infinity;
  const v = new THREE.Vector3();
  const edge = new THREE.Vector3();
  list.forEach((o) => {
    const mc = o.modelEl.components["ceria-model"];
    if (!mc || !mc.radius) return;
    const obj = o.modelEl.object3D;
    obj.updateMatrixWorld(true);
    v.set(0, mc.centerY, 0);
    o.headingEl.object3D.localToWorld(v);
    const r = mc.radius;
    edge.set(r, mc.centerY, 0);
    o.headingEl.object3D.localToWorld(edge);
    v.project(cam);
    edge.project(cam);
    if (v.z > 1) return;
    const sx = rect.left + ((v.x + 1) / 2) * rect.width;
    const sy = rect.top + ((1 - v.y) / 2) * rect.height;
    const ex = rect.left + ((edge.x + 1) / 2) * rect.width;
    const ey = rect.top + ((1 - edge.y) / 2) * rect.height;
    const pr = Math.hypot(ex - sx, ey - sy);
    const d = Math.hypot(clientX - sx, clientY - sy);
    const limit = Math.max(70, pr * 1.3);
    if (d < limit && d / limit < bestD) {
      bestD = d / limit;
      best = o;
    }
  });
  return best;
}

/* ---------- 6. Pengendali narasi ---------- */
const Story = {
  pageId: null,
  targetIdx: null,
  line: 0,
  playing: false,
  run: 0,
  ui: null,

  start(pageId, targetIdx, fromLine = 0) {
    this.pageId = pageId;
    this.targetIdx = targetIdx;
    this.line = fromLine;
    const page = window.CERIA_PAGES[pageId];
    window.audioManager.preload(page.lines.filter((l) => l.src).map((l) => `./assets/audio/narasi/${l.src}`));
    this.play();
  },

  async play() {
    const page = window.CERIA_PAGES[this.pageId];
    if (!page) return;
    const myRun = ++this.run;
    this.playing = true;
    this.ui.setPlaying(true);
    while (this.line < page.lines.length) {
      const ln = page.lines[this.line];
      this.ui.showLine(ln, this.line, page.lines.length);
      this.cue(ln);
      let ok;
      if (ln.sfx) {
        const trigger = window.CERIA_SFX_TRIGGERS[ln.sfx];
        const o = trigger && this.findObject(trigger);
        if (o) objectReact(o);
        ok = await window.audioManager.playNarrationSfx(ln.sfx);
      } else {
        ok = await window.audioManager.speakLine(`./assets/audio/narasi/${ln.src}`, ln.text);
      }
      if (!ok || myRun !== this.run) return;
      await new Promise((r) => setTimeout(r, 380));
      if (myRun !== this.run) return;
      this.line++;
    }
    this.playing = false;
    this.ui.setPlaying(false);
    this.ui.showDone(page);
  },

  pause() {
    this.run++;
    this.playing = false;
    window.audioManager.stopVoice();
    this.ui.setPlaying(false);
  },

  restart() {
    this.pause();
    this.line = 0;
    if (this.pageId) this.play();
  },

  toggle() {
    if (!this.pageId) return;
    if (this.playing) this.pause();
    else {
      const page = window.CERIA_PAGES[this.pageId];
      if (this.line >= page.lines.length) this.line = 0;
      this.play();
    }
  },

  findObject(id) {
    return (objectsByTarget[this.targetIdx] || []).find((o) => o.cfg.id === id);
  },

  // Objek yang disebut dalam kalimat ikut bergerak
  cue(ln) {
    const text = (ln.text || "").toLowerCase();
    (objectsByTarget[this.targetIdx] || []).forEach((o) => {
      if ((o.cfg.cue || []).some((w) => text.includes(w.toLowerCase()))) {
        const m = o.motionEl.components["ceria-motion"];
        if (m) m.excite(2);
        o.el.removeAttribute("animation__cue");
        o.el.setAttribute("animation__cue", {
          property: "position",
          from: `${o.cfg.x} ${o.cfg.h || 0} ${-o.cfg.y}`,
          to: `${o.cfg.x} ${(o.cfg.h || 0) + 0.03} ${-o.cfg.y}`,
          dir: "alternate",
          loop: 1,
          dur: 260,
          easing: "easeOutQuad"
        });
      }
    });
  },

  // Sentuhan objek: hentikan narasi sejenak, mainkan suara objek, lalu lanjutkan
  async tapObject(o) {
    const wasPlaying = this.playing;
    this.pause();
    objectReact(o);
    this.ui.toast(o.cfg.label);
    const myRun = ++this.run;
    if (o.cfg.sfx) {
      await window.audioManager.playNarrationSfx(o.cfg.sfx);
      if (myRun !== this.run) return;
    }
    const v = window.CERIA_VOICES[o.cfg.voice];
    if (v) {
      this.ui.showVoice(v);
      const ok = await window.audioManager.speakLine(`./assets/audio/narasi/${v.src}`, v.text);
      if (!ok || myRun !== this.run) return;
    }
    if (wasPlaying) {
      await new Promise((r) => setTimeout(r, 500));
      if (myRun === this.run) this.play();
    } else {
      const page = window.CERIA_PAGES[this.pageId];
      if (page && this.line < page.lines.length) this.ui.showLine(page.lines[this.line], this.line, page.lines.length);
    }
  }
};

/* ---------- 7. Antarmuka ---------- */
document.addEventListener("DOMContentLoaded", () => {
  buildScenes();

  const $ = (id) => document.getElementById(id);
  const landing = $("landing-screen");
  const hud = $("ar-hud");
  const scanFrame = $("scan-frame");
  const indicator = $("page-indicator");
  const subPanel = $("subtitle-panel");
  const subText = $("subtitle-text");
  const subWho = $("subtitle-who");
  const progress = $("line-progress");
  const sceneEl = $("ar-scene");
  const previewBar = $("preview-bar");
  let showSub = true;
  let muted = false;
  let activeTarget = null;
  let lostTimer = null;
  let previewMode = false;

  const WHO = { narator: "Narator", kakek: "Kakek", rafi: "Rafi" };

  Story.ui = {
    showLine(ln, i, total) {
      if (ln.sfx) {
        subWho.textContent = "Suara";
        subWho.className = "who who-sfx";
      } else {
        subWho.textContent = WHO[ln.who] || "";
        subWho.className = `who who-${ln.who}`;
      }
      subText.textContent = ln.text;
      progress.style.width = `${((i + 1) / total) * 100}%`;
      if (showSub) subPanel.classList.remove("hidden");
    },
    showVoice(v) {
      subWho.textContent = WHO[v.who] || "";
      subWho.className = `who who-${v.who}`;
      subText.textContent = v.text;
      if (showSub) subPanel.classList.remove("hidden");
    },
    showDone() {
      subWho.textContent = "Selesai";
      subWho.className = "who who-sfx";
      subText.textContent = "Ketuk Ulangi untuk mendengar lagi, atau pindai halaman berikutnya!";
      progress.style.width = "100%";
    },
    setPlaying(p) {
      $("icon-play").classList.toggle("hidden", p);
      $("icon-pause").classList.toggle("hidden", !p);
      $("label-play").textContent = p ? "Jeda" : "Putar";
    },
    toast(msg) {
      const t = $("tap-toast");
      t.textContent = msg;
      t.classList.remove("hidden");
      clearTimeout(this._tt);
      this._tt = setTimeout(() => t.classList.add("hidden"), 2200);
    }
  };

  function enterPage(idx) {
    const pageId = window.CERIA_TARGET_PAGE[idx];
    const page = window.CERIA_PAGES[pageId];
    clearTimeout(lostTimer);
    scanFrame.classList.add("hidden");
    indicator.textContent = page.title;
    indicator.classList.add("detected");
    if (activeTarget === idx && Story.pageId === pageId) {
      // halaman yang sama terdeteksi lagi: lanjutkan dari kalimat terakhir
      if (!Story.playing) Story.play();
    } else if (Story.pageId === pageId && !Story.playing) {
      Story.targetIdx = idx;
      Story.play();
    } else {
      Story.pause();
      Story.start(pageId, idx, 0);
    }
    activeTarget = idx;
  }

  function leavePage(idx) {
    if (activeTarget !== idx) return;
    clearTimeout(lostTimer);
    // beri jeda singkat agar narasi tidak terputus saat kamera goyang
    lostTimer = setTimeout(() => {
      Story.pause();
      scanFrame.classList.remove("hidden");
      indicator.textContent = "Mencari Halaman Buku...";
      indicator.classList.remove("detected");
      subPanel.classList.add("hidden");
    }, 1500);
  }

  Object.keys(objectsByTarget).forEach((idx) => {
    const t = $(`target-${idx}`);
    t.addEventListener("targetFound", () => enterPage(idx));
    t.addEventListener("targetLost", () => leavePage(idx));
  });

  // Sentuhan pada layar AR (di luar tombol)
  window.addEventListener("pointerup", (e) => {
    if (activeTarget === null || hud.classList.contains("hidden")) return;
    if (e.target.closest("button, .modal, .hud-top, .hud-controls, #preview-bar")) return;
    const o = pickObject(e.clientX, e.clientY, activeTarget);
    if (o) Story.tapObject(o);
  });

  const preloadSfx = () => window.audioManager.preload(
    ["sapi", "ayam", "apel", "burung", "hujan", "sungai", "siram", "kupu", "sampah", "piala", "tepuk", "kilau"].map((n) => `./assets/audio/sfx/${n}.mp3`)
      .concat(Object.values(window.CERIA_VOICES).map((v) => `./assets/audio/narasi/${v.src}`))
  );

  $("btn-guide").addEventListener("click", () => $("guide-modal").classList.remove("hidden"));
  $("btn-close-guide").addEventListener("click", () => $("guide-modal").classList.add("hidden"));

  $("btn-start").addEventListener("click", async () => {
    window.audioManager.unlock();
    preloadSfx();
    landing.classList.add("hidden");
    hud.classList.remove("hidden");
    const sys = sceneEl.systems["mindar-image-system"];
    try {
      if (sys) await sys.start();
    } catch (err) {
      console.error(err);
    }
    const hello = window.CERIA_VOICES.sambutan;
    Story.ui.showVoice(hello);
    window.audioManager.speakLine(`./assets/audio/narasi/${hello.src}`, hello.text);
  });

  sceneEl.addEventListener("arError", () => {
    Story.ui.toast("Kamera tidak bisa dibuka. Izinkan akses kamera lalu muat ulang halaman.");
  });

  // Mode pratinjau tanpa kamera (untuk menguji model, suara, dan narasi di laptop)
  function startPreview() {
    previewMode = true;
    window.audioManager.unlock();
    preloadSfx();
    landing.classList.add("hidden");
    hud.classList.remove("hidden");
    document.body.classList.add("preview");
    previewBar.classList.remove("hidden");
    scanFrame.classList.add("hidden");
    const cam = sceneEl.querySelector("[camera]");
    if (cam) cam.setAttribute("camera", "fov", 50);
  }
  const backdrops = {};
  function previewTarget(idx) {
    // jarak kamera menyesuaikan layar agar seluruh halaman terlihat
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const vfov = deg(50);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const dist = Math.max(0.6 / Math.tan(hfov / 2), 0.75 / Math.tan(vfov / 2));
    Object.keys(objectsByTarget).forEach((k) => {
      const o3 = $(`target-${k}`).object3D;
      o3.visible = k === String(idx);
      o3.matrixAutoUpdate = true;
      o3.position.set(0, -0.05, -dist);
      o3.rotation.set(deg(-50), 0, 0);
      o3.scale.set(1, 1, 1);
      if (k === String(idx) && !backdrops[k]) {
        // gambar halaman buku sebagai alas (hanya di mode pratinjau)
        const tex = new THREE.TextureLoader().load(`./assets/markers/pratinjau/target-${k}.jpg`);
        tex.colorSpace = THREE.SRGBColorSpace;
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 2336 / 1752), new THREE.MeshBasicMaterial({ map: tex }));
        mesh.position.z = -0.002;
        o3.add(mesh);
        backdrops[k] = mesh;
      }
    });
    previewBar.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.target === String(idx)));
    enterPage(String(idx));
  }
  $("btn-preview").addEventListener("click", () => {
    startPreview();
    previewTarget(7);
  });
  previewBar.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => previewTarget(b.dataset.target)));

  $("btn-replay").addEventListener("click", () => Story.restart());
  $("btn-play").addEventListener("click", () => Story.toggle());
  $("btn-subtitle").addEventListener("click", () => {
    showSub = !showSub;
    $("btn-subtitle").classList.toggle("off", !showSub);
    if (showSub && activeTarget !== null) subPanel.classList.remove("hidden");
    else subPanel.classList.add("hidden");
  });
  $("btn-mute").addEventListener("click", () => {
    muted = !muted;
    window.audioManager.setMute(muted);
    $("icon-sound").classList.toggle("hidden", muted);
    $("icon-muted").classList.toggle("hidden", !muted);
    $("label-mute").textContent = muted ? "Bisu" : "Suara";
  });

  // Parental gate: tahan 3 detik untuk keluar
  const exitBtn = $("btn-parental-exit");
  const prog = $("parental-progress");
  let holdTimer = null;
  let holdStart = 0;
  const HOLD = 3000;
  function cancelHold() {
    clearInterval(holdTimer);
    holdTimer = null;
    prog.style.width = "0%";
  }
  exitBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    holdStart = Date.now();
    holdTimer = setInterval(() => {
      const el = Date.now() - holdStart;
      prog.style.width = `${Math.min(100, (el / HOLD) * 100)}%`;
      if (el >= HOLD) {
        cancelHold();
        Story.pause();
        Story.pageId = null;
        activeTarget = null;
        const sys = sceneEl.systems["mindar-image-system"];
        if (sys && !previewMode) sys.stop();
        hud.classList.add("hidden");
        previewBar.classList.add("hidden");
        document.body.classList.remove("preview");
        Object.keys(objectsByTarget).forEach((k) => ($(`target-${k}`).object3D.visible = false));
        previewMode = false;
        landing.classList.remove("hidden");
      }
    }, 50);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => exitBtn.addEventListener(ev, cancelHold));

  if (new URLSearchParams(location.search).has("pratinjau")) {
    // tunggu scene siap agar kamera tersedia
    const go = () => { startPreview(); previewTarget(new URLSearchParams(location.search).get("pratinjau") || 7); };
    if (sceneEl.hasLoaded) go(); else sceneEl.addEventListener("loaded", go);
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("./sw.js").catch((err) => console.warn("Service Worker gagal:", err));
  }
});
