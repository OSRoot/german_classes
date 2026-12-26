# -*- coding: utf-8 -*-
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = ROOT / "js" / "vocab-data.js"

rows = []
for path in sorted(DATA.glob("vocab_*.txt")):
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split("|")
        if len(parts) != 7:
            raise SystemExit(f"bad row in {path.name}: {line}")
        de, da, tf, ex_de, ex_da, ex_tf, cat = parts
        rows.append({
            "de": de, "da": da, "tf": tf,
            "exDe": ex_de, "exDa": ex_da, "exTf": ex_tf,
            "cat": cat,
        })

OUT.write_text(
    "window.TELC_VOCAB = " + json.dumps(rows, ensure_ascii=False, indent=2) + ";\n",
    encoding="utf-8",
)
print(f"wrote {len(rows)} words to {OUT}")
