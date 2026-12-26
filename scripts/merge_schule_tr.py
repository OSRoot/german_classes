# -*- coding: utf-8 -*-
"""Merge partial translation files, clean headers, write schule_tr_*.json."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

GROUPS = {
    "schule_tr_a.json": ["kontakte", "alleine", "gesund", "fremdsprachen", "eu-lesen", "petra", "eu-luecken", "extremsport", "schule-stress", "essen", "lernen", "wg", "plastik", "vielfalt", "lerngewohnheiten"],
    "schule_tr_b.json": ["fans", "serien", "theater", "wohnung", "jugend", "kulturen-de", "sport-hobby", "abschreibung", "online", "sehen", "freizeit", "beziehungen", "kaffee", "tanzen", "phantom"],
    "schule_tr_c.json": ["hobbys", "krankheit", "ereignisse", "aeusseres", "arbeit-lernen", "einkaufen-damals", "zusammenleben", "bibliothek", "kinder-sprachen", "freundschaft", "musik", "medien", "sport", "haustiere", "einkaufen-de", "kino"],
}

HEADER_RE = re.compile(
    r"^(El\s*KARI.*|EL KARI.*|ECL.*|DEUTSCH NIVEAUSTUFE.*|LESEVERSTEHEN.*|"
    r"الألمانية المستوى.*|فهم المقروء.*|مجموعة الكلمات.*|"
    r"Talmanit aswir.*|Lfahm n tɣuri.*|Agraw n wawalen.*|"
    r"Wörtergruppe.*|Wortgruppen.*)$",
    re.I,
)


def load_all():
    merged = {}
    for path in sorted(DATA.glob("*.json")):
        name = path.name
        if not (name.startswith("_tr_") or name.startswith("schule_tr_")):
            continue
        try:
            obj = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            print("skip invalid", name)
            continue
        if isinstance(obj, dict):
            for k, v in obj.items():
                if isinstance(v, dict) and v.get("da") and v.get("tf"):
                    merged[k] = v
    return merged


DROP_LINE = re.compile(
    r"^(مدرسة اللغة|الأستاذ|الألمانية المستوى|فهم المقروء|مجموعة الكلمات|"
    r"Aɣerbaz n tutlayt|Aselmad:|Talmanit aswir|Lfahm n tɣuri|Agraw n wawalen|"
    r"Sprachschule|Lehrer|El KARI|EL KARI|DEUTSCH NIVEAUSTUFE|LESEVERSTEHEN|"
    r"Wörtergruppe|Wortgruppen|Wortliste|Teil\s*\d|الجزء\s*\d|Aḥric\s*\d|"
    r"\*تعمير|\*Aččar|\*Ergänzen|Ergänzen Sie|Lesen Sie|Sie lesen|"
    r"قراءة هاد النص|قراءة النص|Taɣuri n uḍris|Taɣuri n-uḍris|"
    r"الموضوع:|asentel:)",
    re.I,
)


def clean_text(s):
    text = str(s)
    text = re.sub(
        r"(?:مدرسة اللغة|Sprachschule)\s*[:：]?\s*(?:OXFORD|Oxford)\.?\s*",
        "",
        text,
        flags=re.I,
    )
    text = re.sub(
        r"(?:الأستاذ|Aselmad|Lehrer)\s*[:：]?\s*(?:EL\s*KARI(?:\s*MOHAMED)?|El\s*Kari(?:\s*Mohamed)?)\.?\s*",
        "",
        text,
        flags=re.I,
    )
    lines = []
    for line in text.splitlines():
        t = line.strip()
        if not t:
            lines.append("")
            continue
        if HEADER_RE.match(t) or DROP_LINE.match(t):
            continue
        if t.startswith("A_") or t.startswith("A-") or t.startswith("A:"):
            continue
        if re.match(r"^[A-N0-9]{1,2}[_\-.:]\s", t) and len(t) < 90:
            continue
        lines.append(line.rstrip())
    text = "\n".join(lines)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    text = text.replace("Tfransist", "Urupa").replace("Taturuft", "Urupa")
    text = text.replace("Tadukli Taturuft", "Tadukli Turupt")
    text = re.sub(r"\.{4,}", " ", text)
    text = re.sub(r" {2,}", " ", text)
    return text


merged = load_all()
print("found", len(merged), "units")
for fname, ids in GROUPS.items():
    out = {}
    missing = []
    for uid in ids:
        if uid not in merged:
            missing.append(uid)
            continue
        item = dict(merged[uid])
        item["da"] = clean_text(item["da"])
        item["tf"] = clean_text(item["tf"])
        out[uid] = item
    (DATA / fname).write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(fname, "wrote", len(out), "missing", missing)
