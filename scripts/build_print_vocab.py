# -*- coding: utf-8 -*-
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
raw = (ROOT / "js" / "vocab-data.js").read_text(encoding="utf-8")
data = json.loads(raw.split("=", 1)[1].strip().rstrip(";"))

rows = []
for w in data:
    rows.append(
        "<tr>"
        f"<td>{w['de']}</td>"
        f"<td dir='rtl'>{w['da']}</td>"
        f"<td>{w['tf']}</td>"
        f"<td>{w['exDe']}<br><span dir='rtl'>{w['exDa']}</span><br>{w['exTf']}</td>"
        "</tr>"
    )

html = f"""<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <title>06 Wortschatz · TELC B1</title>
  <link rel="stylesheet" href="pdf.css">
</head>
<body>
  <h1>Wortschatz · {len(data)} Wörter</h1>
  <div class="tri">
    <p class="de">Jedes Wort hat eine Bedeutung auf Darija und Tmaziɣt und einen Beispielsatz.</p>
    <p class="da"><span class="tag">دارجة الناظور</span>كل كلمة فيها المعنى بالدارجة وتمازيغت وجملة مثال.</p>
    <p class="tf"><span class="tag">Tmaziɣt n Naḍor</span>Kra n wawal ɣur-s lmeɛna s Ddarija d Tmaziɣt d tefyirt n umedya.</p>
  </div>
  <table>
    <tr><th>Deutsch</th><th>Darija</th><th>Tmaziɣt</th><th>Beispiel</th></tr>
    {''.join(rows)}
  </table>
</body>
</html>
"""
(ROOT / "print" / "06-wortschatz.html").write_text(html, encoding="utf-8")
print("wrote print/06-wortschatz.html", len(data))
