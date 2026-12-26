# -*- coding: utf-8 -*-
"""Build js/schule-data.js from extracted school pages plus answers, questions, translations."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
extracted = json.loads((ROOT / "data" / "schule_extracted.json").read_text(encoding="utf-8"))
answers = json.loads((ROOT / "data" / "schule_answers.json").read_text(encoding="utf-8"))
banks = json.loads((ROOT / "data" / "schule_banks.json").read_text(encoding="utf-8"))

questions = {}
for name in ("schule_questions.json", "schule_questions_b.json", "schule_questions_c.json"):
    questions.update(json.loads((ROOT / "data" / name).read_text(encoding="utf-8")))

tr = {}
for name in ("schule_tr_a.json", "schule_tr_b.json", "schule_tr_c.json"):
    path = ROOT / "data" / name
    if path.exists():
        tr.update(json.loads(path.read_text(encoding="utf-8")))

CUT_MARKERS = (
    "Wörtergruppe",
    "Wortgruppen",
    "Wortliste",
    "Antwortmöglichkeiten",
    "Fragen zum Text",
    "Fragen (B1",
    "Fragen:",
)

HEADER_PREFIXES = (
    "el kari",
    "ecl ",
    "deutsch niveaustufe",
    "leseverstehen",
    "lesen sie",
    "sie lesen",
    "sie möchten",
    "ihre deutsche freundin",
    "informationen, die nicht",
    "sprachschule",
    "lehrer",
    "lehre:",
    "teil 1",
    "ergänzen sie",
    "*ergänzen",
    "---",
    "der text ist von",
)


def page_label(pages):
    if len(pages) == 1:
        return str(pages[0])
    if pages == list(range(pages[0], pages[-1] + 1)):
        return f"{pages[0]}–{pages[-1]}"
    return ", ".join(str(p) for p in pages)


def strip_body(raw, title):
    lines = []
    started = False
    for line in raw.splitlines():
        s = line.strip()
        if not s:
            if started:
                lines.append("")
            continue
        low = s.lower()
        if any(low.startswith(m.lower()) or m.lower() in low[:40] for m in CUT_MARKERS):
            break
        if (
            "falsch gewertet" in low
            or "in stichworten" in low
            or "beantworten sie danach" in low
            or low.startswith("zur richtigen antwort")
            or low.startswith("text und beantworten")
            or low.startswith("thema „bibliothek“")
            or low.startswith("lesen sie den text und ordnen")
            or low.startswith("ergänzen sie")
            or low.startswith("*ergänzen")
            or low in {"text:", "---"}
        ):
            continue
        if not started:
            if s == title or title.lower() in low:
                started = True
                continue
            if any(low.startswith(p) for p in HEADER_PREFIXES):
                continue
            if s.lower() == title.lower() or (len(s) < 48 and s[:1].isupper() and "." not in s and "," not in s and not s.lower().startswith("liebe")):
                started = True
                continue
        started = True
        lines.append(s)
    text = "\n".join(lines).strip()
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text


BANK_RE = re.compile(
    r"(?:^|\s)([A-N]|[0-9]{1,2})\s*[_\-.:]\s*([^A-N0-9\n][^\n]*?)(?=(?:\s+[A-N0-9]{1,2}\s*[_\-.:])|$)",
    re.M,
)


def parse_bank(raw):
    # Prefer the tail after the last bank heading.
    tail = raw
    for marker in ("Wörtergruppe", "Wortgruppen", "Wortliste", "Antwortmöglichkeiten", "Wörtergruppe:"):
        idx = raw.rfind(marker)
        if idx != -1:
            tail = raw[idx:]
            break
    else:
        # numbered lists like "1- jedem Ereignis"
        m = re.search(r"\n1[\-_.:]", raw)
        if m:
            tail = raw[m.start():]
        else:
            m = re.search(r"\nA[\-_.:]", raw)
            if m:
                tail = raw[m.start():]
    items = []
    seen = set()
    for m in BANK_RE.finditer(tail.replace("\n", " ")):
        wid = m.group(1)
        text = re.sub(r"\s+", " ", m.group(2)).strip(" .")
        if not text or wid in seen:
            continue
        seen.add(wid)
        items.append({"id": wid, "text": text})
    return items


KINO_TEXT = """Ein unvergesslicher Kinoabend
Letzte {{1}} habe ich mit meinen Freunden einen unvergesslichen Abend im Kino {{2}}.
Wir hatten uns schon lange darauf gefreut, den neuen Actionfilm zu sehen, der überall empfohlen wurde.
Als wir {{3}}, war das Kino bereits gut gefüllt, und es herrschte eine lebhafte Atmosphäre.
Schon am Eingang konnten wir den verführerischen Duft von frischem Popcorn riechen.
Natürlich konnten wir nicht widerstehen und kauften uns eine große Tüte, bevor wir in den Saal gingen.
Auch Nachos und Getränke durften nicht {{4}}, denn ein Kinoerlebnis ist einfach nicht vollständig ohne Snacks.
Nach dem Film waren wir alle noch ganz aufgeregt und wollten unsere Eindrücke teilen.
Also setzten wir uns in ein nahegelegenes Café und diskutierten über die besten Szenen.
Jeder von uns hatte einen anderen {{5}}, und es war interessant zu hören, was den anderen besonders gefallen hatte.
Als wir schließlich nach Hause {{6}}, waren wir uns einig, dass wir diesen Abend bald wiederholen sollten.
Das {{7}} Kinoerlebnis hat uns nicht nur den Alltag vergessen lassen, {{8}} auch unsere {{9}} gestärkt.
Wir freuen uns schon auf {{10}} Film, der uns genauso begeistern wird."""


def default_hint(unit):
    if unit["type"] == "cloze":
        return (
            "Lückentext aus dem Schulheft. Die passende Wortgruppe wählen und danach prüfen.",
            "نص فيه فراغات من كناش المدرسة. اختيار الكلمة المناسبة ومن بعد التحقق.",
            "Aḍris s tlemma seg udlis n uɣerbaz. Afran n wawal iwulmen, ssyen asteqsi.",
        )
    return (
        "Lesetext aus dem Schulheft. Die Fragen kurz in Stichworten beantworten.",
        "نص قراءة من كناش المدرسة. الجواب على الأسئلة باختصار وبكلمات مفتاحية.",
        "Aḍris n tɣuri seg udlis n uɣerbaz. Tiririt ɣef iseqsiyen s wawalen igejdanen.",
    )


units = []
missing_tr = []
for src in extracted:
    uid = src["id"]
    meta = answers.get(uid, {})
    raw = src["raw"]
    raw = re.sub(r"\.{2,}\s*\(?\s*(\d+)\s*\)?\s*\.{2,}", r"{{\1}}", raw)
    raw = re.sub(r"_{2,}\s*\((\d+)\)\s*_{2,}", r"{{\1}}", raw)
    raw = re.sub(r"\((\d+)\)", r"{{\1}}", raw)
    body = KINO_TEXT if uid == "kino" else strip_body(raw, src["title"])
    body = re.sub(r"\.{3,}", " ", body)
    body = re.sub(r"\s+\{\{", " {{", body)
    body = re.sub(r"\}\}\s+", "}} ", body)
    bank = [{"id": a, "text": b} for a, b in banks.get(uid, [])]
    t = tr.get(uid, {})
    if not t.get("da") or not t.get("tf"):
        missing_tr.append(uid)
    hint = default_hint(src)
    unit = {
        "id": uid,
        "nr": src["nr"],
        "pages": src["pages"],
        "pageLabel": page_label(src["pages"]),
        "title": src["title"],
        "kind": src["kind"],
        "type": src["type"],
        "text": body,
        "textPlain": re.sub(r"\{\{(\d+)\}\}", r"(\1)", body),
        "bank": bank,
        "answers": meta.get("answers", {}),
        "answerKeys": meta.get("answerKeys", {}),
        "example": meta.get("example", ""),
        "questions": questions.get(uid, []),
        "da": t.get("da", ""),
        "tf": t.get("tf", ""),
        "hintDe": t.get("hintDe", hint[0]),
        "hintDa": t.get("hintDa", hint[1]),
        "hintTf": t.get("hintTf", hint[2]),
    }
    units.append(unit)

out = ROOT / "js" / "schule-data.js"
out.write_text("window.SCHULE_UNITS = " + json.dumps(units, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print("units", len(units), "missing translations", missing_tr)
for u in units:
    gaps = re.findall(r"\{\{(\d+)\}\}", u["text"])
    print(u["id"], "pages", u["pageLabel"], "bank", len(u["bank"]), "gaps", gaps, "qs", len(u["questions"]), "textlen", len(u["text"]))
