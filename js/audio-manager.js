// AudioManager: narasi per kalimat, efek suara objek 3D, musik latar dengan ducking.
// Semua suara dimainkan lewat Web Audio API (buffer), sehingga responsif di ponsel.
// Jika file audio gagal dimuat, kalimat dibacakan dengan Web Speech API (id-ID) sebagai cadangan.
class AudioManager {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.loading = new Map();
    this.muted = false;
    this.bgmLevel = 0.32;
    this.bgmDuck = 0.08;
    this.voiceSource = null;
    this.voiceToken = 0;
    this.ttsVoice = null;
    if ("speechSynthesis" in window) {
      const pick = () => {
        const v = window.speechSynthesis.getVoices();
        this.ttsVoice = v.find((x) => x.lang && x.lang.toLowerCase().startsWith("id")) || null;
      };
      pick();
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  // Harus dipanggil dari gestur pengguna (tombol Mulai)
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx && AC) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0;
      this.bgmGain.connect(this.master);
      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 1.0;
      this.voiceGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(this.master);
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    this.startBGM();
  }

  load(url) {
    if (this.buffers.has(url)) return Promise.resolve(this.buffers.get(url));
    if (this.loading.has(url)) return this.loading.get(url);
    const p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((ab) => new Promise((res, rej) => this.ctx.decodeAudioData(ab, res, rej)))
      .then((buf) => {
        this.buffers.set(url, buf);
        this.loading.delete(url);
        return buf;
      })
      .catch((err) => {
        this.loading.delete(url);
        console.warn("Audio gagal dimuat:", url, err);
        return null;
      });
    this.loading.set(url, p);
    return p;
  }

  preload(urls) {
    if (!this.ctx) return Promise.resolve();
    return Promise.all(urls.map((u) => this.load(u)));
  }

  async startBGM() {
    if (!this.ctx || this.bgmSource) return;
    const buf = await this.load("./assets/audio/sfx/bgm.mp3");
    if (!buf || this.bgmSource) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.bgmGain);
    src.start();
    this.bgmSource = src;
    this.rampBGM(this.muted ? 0 : this.bgmLevel, 1.5);
  }

  rampBGM(target, time = 0.3) {
    if (!this.bgmGain) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
    this.bgmGain.gain.linearRampToValueAtTime(target, now + time);
  }

  duck(on) {
    if (this.muted) return;
    this.rampBGM(on ? this.bgmDuck : this.bgmLevel, on ? 0.25 : 0.8);
  }

  setMute(m) {
    this.muted = m;
    if (this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(m ? 0 : 1, now, 0.05);
    }
    if (m && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  // Memutar satu buffer pada jalur tertentu; resolve saat selesai atau dihentikan
  playBuffer(buf, bus) {
    return new Promise((resolve) => {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(bus);
      src.onended = () => resolve(src);
      src.start();
      if (bus === this.voiceGain) this.voiceSource = src;
      src._resolve = resolve;
    });
  }

  stopVoice() {
    this.voiceToken++;
    if (this.voiceSource) {
      try { this.voiceSource.stop(); } catch (_) {}
      this.voiceSource = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    this.duck(false);
  }

  // Kalimat narasi / dialog. Mengembalikan true jika selesai normal, false jika dihentikan.
  async speakLine(url, text) {
    const token = ++this.voiceToken;
    this.duck(true);
    const buf = this.ctx ? await this.load(url) : null;
    if (token !== this.voiceToken) return false;
    let ok;
    if (buf) {
      await this.playBuffer(buf, this.voiceGain);
      ok = token === this.voiceToken;
    } else {
      ok = await this.speakTTS(text, token);
    }
    if (token === this.voiceToken) this.duck(false);
    return ok;
  }

  speakTTS(text, token) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || this.muted) {
        setTimeout(() => resolve(token === this.voiceToken), 1200);
        return;
      }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "id-ID";
      u.rate = 0.9;
      u.pitch = 1.1;
      if (this.ttsVoice) u.voice = this.ttsVoice;
      u.onend = () => resolve(token === this.voiceToken);
      u.onerror = () => resolve(false);
      window.speechSynthesis.speak(u);
    });
  }

  // Efek suara di dalam alur narasi (ikut dihentikan bila narasi dihentikan)
  async playNarrationSfx(name) {
    const token = ++this.voiceToken;
    const buf = this.ctx ? await this.load(`./assets/audio/sfx/${name}.mp3`) : null;
    if (!buf || token !== this.voiceToken) return token === this.voiceToken;
    this.duck(true);
    await this.playBuffer(buf, this.voiceGain);
    if (token === this.voiceToken) this.duck(false);
    return token === this.voiceToken;
  }

  // Efek suara sentuhan objek (tidak menghentikan apa pun)
  async playSfx(name) {
    if (!this.ctx || this.muted || !name) return;
    const buf = await this.load(`./assets/audio/sfx/${name}.mp3`);
    if (buf) await this.playBuffer(buf, this.sfxGain);
  }
}

window.audioManager = new AudioManager();
