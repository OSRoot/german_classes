import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
BROWSER = CHROME if CHROME.exists() else EDGE
OUT = ROOT / "pdfs"
OUT.mkdir(exist_ok=True)

FILES = [
    "01-start",
    "02-lesen",
    "03-bausteine",
    "04-hoeren",
    "05-schreiben",
    "06-wortschatz",
]

for name in FILES:
    src = (ROOT / "print" / f"{name}.html").resolve().as_uri()
    dest = OUT / f"{name}.pdf"
    cmd = [
        str(BROWSER),
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={dest}",
        src,
    ]
    print("making", dest.name)
    subprocess.run(cmd, check=True)
    print(" wrote", dest, dest.stat().st_size)
