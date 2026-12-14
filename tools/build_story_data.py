"""Membuat js/story-data.js dari meta.json hasil make_voice.py."""
import json, sys
meta_path, out_path = sys.argv[1:3]
m = json.load(open(meta_path, encoding="utf-8"))
# Urutan target mengikuti assets/markers/targets.mind (lihat README.md)
target_to_page = {0: "hal6", 1: "hal5", 2: "hal4", 3: "hal3", 4: "hal2", 5: "hal1", 6: "pembuka", 7: "pembuka"}
out = "// Dibuat otomatis dari tools/story_script.json (narasi Piper TTS id_ID).\n"
out += "// Urutan target mengikuti assets/markers/targets.mind.\n"
out += "window.CERIA_TARGET_PAGE = " + json.dumps(target_to_page) + ";\n\n"
out += "window.CERIA_PAGES = " + json.dumps(m["pages"], ensure_ascii=False, indent=2) + ";\n\n"
out += "window.CERIA_VOICES = " + json.dumps(m["extra"], ensure_ascii=False, indent=2) + ";\n"
open(out_path, "w", encoding="utf-8").write(out)
print("ditulis:", out_path)
