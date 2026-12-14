"""Generate Indonesian narration MP3s with Piper (id_ID-news_tts-medium).

Pemakaian (dari folder ceria-ar):
  pip install piper-tts
  # unduh id_ID-news_tts-medium.onnx dan .onnx.json dari rhasspy/piper-voices
  python3 tools/make_voice.py tools/story_script.json assets/audio/narasi tools/meta.json path/ke/id_ID-news_tts-medium.onnx
  python3 tools/build_story_data.py tools/meta.json js/story-data.js
Butuh ffmpeg (dengan filter rubberband) di PATH.
Each line becomes one MP3. Speaker styles:
  narator: natural voice, slightly slow
  kakek:   slower and lower pitch (older voice)
  rafi:    a little faster and higher pitch (child voice)
"""
import json, sys, subprocess, wave, os, warnings
warnings.filterwarnings("ignore")
from piper import PiperVoice, SynthesisConfig

script_path, out_dir, meta_path, MODEL = sys.argv[1:5]
voice = PiperVoice.load(MODEL, config_path=MODEL + ".json")

STYLE = {
    "narator": dict(length=1.08, filt="anull"),
    "kakek":   dict(length=1.18, filt="rubberband=pitch=0.80"),
    "rafi":    dict(length=0.98, filt="rubberband=pitch=1.28"),
}

def synth(text, who, out_mp3):
    st = STYLE[who]
    tmp = out_mp3 + ".wav"
    with wave.open(tmp, "wb") as wf:
        voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=st["length"], noise_scale=0.6, noise_w_scale=0.7, sentence_silence=0.25))
    af = f"{st['filt']},apad=pad_dur=0.15,loudnorm=I=-16:TP=-1.5:LRA=11"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", af, "-ar", "24000", "-ac", "1", "-b:a", "64k", out_mp3], check=True)
    os.remove(tmp)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_mp3]).decode().strip())
    return round(dur, 2)

data = json.load(open(script_path))
os.makedirs(out_dir, exist_ok=True)
meta = {"pages": {}, "extra": {}}
for pid, page in data["pages"].items():
    lines = []
    for i, ln in enumerate(page["lines"]):
        if "sfx" in ln:
            lines.append({"sfx": ln["sfx"], "text": ln["text"]})
            continue
        fname = f"{pid}_{i:02d}.mp3"
        dur = synth(ln.get("say", ln["text"]), ln["who"], os.path.join(out_dir, fname))
        lines.append({"who": ln["who"], "text": ln["text"], "src": fname, "dur": dur})
        print(pid, i, ln["who"], dur, flush=True)
    meta["pages"][pid] = {"title": page["title"], "lines": lines}
for key, ln in data["extra_voice"].items():
    fname = f"{key}.mp3"
    dur = synth(ln["text"], ln["who"], os.path.join(out_dir, fname))
    meta["extra"][key] = {"who": ln["who"], "text": ln["text"], "src": fname, "dur": dur}
    print(key, dur, flush=True)
json.dump(meta, open(meta_path, "w"), ensure_ascii=False, indent=1)
