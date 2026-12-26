# -*- coding: utf-8 -*-
"""Extract and clean the 56 school PDF pages into unique study units."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = json.loads((ROOT / "data" / "schule_pages.json").read_text(encoding="utf-8"))

HEADER_RE = re.compile(
    r"(El\s*KARI\s*MOHAMED.*|ECL\s*[–-].*|DEUTSCH NIVEAUSTUFE B1|LESEVERSTEHEN.*|"
    r"Lesen Sie.*|Sie lesen.*|Ihre deutsche Freundin.*|Fragen zum Text.*|"
    r"Fragen \(B1.*|Wörtergruppe.*|Wortgruppen.*|Wortliste.*|Antwortmöglichkeiten.*|"
    r"Sprachschule.*|Lehrer\s*:.*|Lehre:\s*.*|---)",
    re.I,
)


def clean_page(text):
    lines = []
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        if re.match(r"^===== PAGE", line):
            continue
        lines.append(line)
    return "\n".join(lines)


def page_text(n):
    return PAGES[n - 1]["text"]


def join_pages(nums):
    return "\n".join(clean_page(page_text(n)) for n in nums)


def normalize_gaps(text):
    text = text.replace("\u00a0", " ")
    text = re.sub(r"\.{2,}\s*\(?\s*(\d+)\s*\)?\s*\.{2,}", r" {{\1}} ", text)
    text = re.sub(r"_{2,}\s*\((\d+)\)\s*_{2,}", r" {{\1}} ", text)
    text = re.sub(r"\.{2,}\s*\((\d+)\)\s*\.{2,}", r" {{\1}} ", text)
    text = re.sub(r"\.+\((\d+)\)\.+", r" {{\1}} ", text)
    text = re.sub(r"\((\d+)\)", r" {{\1}} ", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r" ?\{\{", " {{", text)
    text = re.sub(r"\}\} ?", "}} ", text)
    return text.strip()


# Unique units covering all 56 pages. Duplicates are merged.
UNITS = [
    {"id": "kontakte", "nr": 1, "pages": [1, 16], "title": "Kontakte und Beziehungen online", "kind": "Bausteine", "type": "cloze"},
    {"id": "alleine", "nr": 2, "pages": [2], "title": "Alleine Reisen", "kind": "Bausteine", "type": "cloze"},
    {"id": "gesund", "nr": 3, "pages": [3], "title": "Gesunde Lebensweise im Alltag", "kind": "Bausteine", "type": "cloze"},
    {"id": "fremdsprachen", "nr": 4, "pages": [4, 31], "title": "Fremdsprachen im modernen Leben", "kind": "Lesen", "type": "qa"},
    {"id": "eu-lesen", "nr": 5, "pages": [5, 6, 32, 33], "title": "Die Europäische Union – Zusammenleben in Europa", "kind": "Lesen", "type": "qa"},
    {"id": "petra", "nr": 6, "pages": [7, 18], "title": "Praktikum: Petra", "kind": "Lesen", "type": "qa"},
    {"id": "eu-luecken", "nr": 7, "pages": [8], "title": "Die Europäische Union – Lückentext", "kind": "Bausteine", "type": "cloze"},
    {"id": "extremsport", "nr": 8, "pages": [9], "title": "Extremsport – Spannung und Risiko", "kind": "Bausteine", "type": "cloze"},
    {"id": "schule-stress", "nr": 9, "pages": [10, 38], "title": "Schule – ein Stresswort?", "kind": "Bausteine", "type": "cloze"},
    {"id": "essen", "nr": 10, "pages": [11, 34], "title": "Essgewohnheiten", "kind": "Bausteine", "type": "cloze"},
    {"id": "lernen", "nr": 11, "pages": [12], "title": "Lebenslanges Lernen", "kind": "Bausteine", "type": "cloze"},
    {"id": "wg", "nr": 12, "pages": [13], "title": "WG in Berlin", "kind": "Bausteine", "type": "cloze"},
    {"id": "plastik", "nr": 13, "pages": [14], "title": "Supermarkt ohne Plastik", "kind": "Lesen", "type": "qa"},
    {"id": "vielfalt", "nr": 14, "pages": [15], "title": "Kulturelle Vielfalt in der Welt", "kind": "Lesen", "type": "qa"},
    {"id": "lerngewohnheiten", "nr": 15, "pages": [17], "title": "Meine Lerngewohnheiten", "kind": "Bausteine", "type": "cloze"},
    {"id": "fans", "nr": 16, "pages": [19], "title": "Fans", "kind": "Bausteine", "type": "cloze"},
    {"id": "serien", "nr": 17, "pages": [20], "title": "Fernsehserien in Deutschland", "kind": "Bausteine", "type": "cloze"},
    {"id": "theater", "nr": 18, "pages": [21], "title": "Jugendtheater in Berlin", "kind": "Lesen", "type": "qa"},
    {"id": "wohnung", "nr": 19, "pages": [22], "title": "Wohnung und Wohnort", "kind": "Bausteine", "type": "cloze"},
    {"id": "jugend", "nr": 20, "pages": [23], "title": "Beziehungen unter Jugendlichen", "kind": "Bausteine", "type": "cloze"},
    {"id": "kulturen-de", "nr": 21, "pages": [24], "title": "Kulturen in Deutschland", "kind": "Lesen", "type": "qa"},
    {"id": "sport-hobby", "nr": 22, "pages": [25], "title": "Sport als Hobby", "kind": "Bausteine", "type": "cloze"},
    {"id": "abschreibung", "nr": 23, "pages": [26], "title": "Abschreiben vom Internet und Flirt-Box", "kind": "Bausteine", "type": "cloze"},
    {"id": "online", "nr": 24, "pages": [27], "title": "Online-Dienstleistungen im Alltag", "kind": "Bausteine", "type": "cloze"},
    {"id": "sehen", "nr": 25, "pages": [28], "title": "Sehenswürdigkeiten in Deutschland", "kind": "Bausteine", "type": "cloze"},
    {"id": "freizeit", "nr": 26, "pages": [29], "title": "Freizeitmöglichkeiten in Deutschland", "kind": "Lesen", "type": "qa"},
    {"id": "beziehungen", "nr": 27, "pages": [30], "title": "Zwischenmenschliche Beziehungen", "kind": "Bausteine", "type": "cloze"},
    {"id": "kaffee", "nr": 28, "pages": [35], "title": "Kaffeehäuser werben für Wien", "kind": "Lesen", "type": "qa"},
    {"id": "tanzen", "nr": 29, "pages": [36], "title": "Tanzen – mein Hobby fürs Leben", "kind": "Bausteine", "type": "cloze"},
    {"id": "phantom", "nr": 30, "pages": [37], "title": "Verbrecherjagd mit Bleistift und Maus", "kind": "Lesen", "type": "qa"},
    {"id": "hobbys", "nr": 31, "pages": [39], "title": "Hobbys und Freizeit", "kind": "Bausteine", "type": "cloze"},
    {"id": "krankheit", "nr": 32, "pages": [40], "title": "Krankheit und Gesundheit", "kind": "Bausteine", "type": "cloze"},
    {"id": "ereignisse", "nr": 33, "pages": [41], "title": "Wichtige Ereignisse im Leben", "kind": "Bausteine", "type": "cloze"},
    {"id": "aeusseres", "nr": 34, "pages": [42, 43], "title": "Das Äußere der Menschen", "kind": "Bausteine", "type": "cloze"},
    {"id": "arbeit-lernen", "nr": 35, "pages": [44], "title": "Arbeiten und Lernen", "kind": "Bausteine", "type": "cloze"},
    {"id": "einkaufen-damals", "nr": 36, "pages": [45], "title": "Einkaufen damals und heute", "kind": "Lesen", "type": "qa"},
    {"id": "zusammenleben", "nr": 37, "pages": [46], "title": "Zusammenleben", "kind": "Bausteine", "type": "cloze"},
    {"id": "bibliothek", "nr": 38, "pages": [47], "title": "Bibliotheken damals und heute", "kind": "Lesen", "type": "qa"},
    {"id": "kinder-sprachen", "nr": 39, "pages": [48], "title": "Fremdsprachen für Kinder", "kind": "Bausteine", "type": "cloze"},
    {"id": "freundschaft", "nr": 40, "pages": [49], "title": "Freundschaft", "kind": "Bausteine", "type": "cloze"},
    {"id": "musik", "nr": 41, "pages": [50], "title": "Musik und Kunst", "kind": "Bausteine", "type": "cloze"},
    {"id": "medien", "nr": 42, "pages": [51], "title": "Soziale Medien – Chancen und Risiken", "kind": "Bausteine", "type": "cloze"},
    {"id": "sport", "nr": 43, "pages": [52], "title": "Sport", "kind": "Bausteine", "type": "cloze"},
    {"id": "haustiere", "nr": 44, "pages": [53, 54], "title": "Kinder und Haustiere", "kind": "Bausteine", "type": "cloze"},
    {"id": "einkaufen-de", "nr": 45, "pages": [55], "title": "Einkaufen in Deutschland", "kind": "Bausteine", "type": "cloze"},
    {"id": "kino", "nr": 46, "pages": [56], "title": "Ein unvergesslicher Kinoabend", "kind": "Lesen", "type": "mixed"},
]

covered = sorted({p for u in UNITS for p in u["pages"]})
assert covered == list(range(1, 57)), covered

out = []
for u in UNITS:
    raw = join_pages(u["pages"][: 2 if u["id"] == "eu-lesen" else 1] if u["id"] != "eu-lesen" else [5, 6])
    # For duplicates, first occurrence is enough.
    if u["id"] == "eu-lesen":
        raw = join_pages([5, 6])
    elif u["id"] == "aeusseres":
        raw = join_pages([42, 43])
    else:
        raw = join_pages([u["pages"][0]])
    out.append({
        "id": u["id"],
        "nr": u["nr"],
        "pages": u["pages"],
        "title": u["title"],
        "kind": u["kind"],
        "type": u["type"],
        "raw": raw,
        "text": normalize_gaps(raw),
    })

(ROOT / "data" / "schule_extracted.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print("units", len(out), "pages", covered)
print(out[0]["text"][:500])
print("---")
print(out[32]["text"][:400])
print("--- kaffee questions? ---")
print("Fragen" in out[27]["raw"], "Fragen" in out[29]["raw"])
