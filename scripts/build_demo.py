"""Build only the public, browser-local portfolio demo into a fresh output directory."""
from pathlib import Path
import argparse
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "mini-vlat-frontend"
DEMO = ROOT / "demo"
IDS = ("treemap", "histogram", "100stacked", "map")
SCRIPTS = ("core-render", "script-testA", "script-testB", "script-testC", "script-testD",
           "script-results", "script-feedback", "script-feedback-view")
CSS = ("style", "home", "research-theme", "results", "style-feedback",
       "style-testA", "style-testB", "style-testC", "style-testD")

def build(output):
    output = Path(output).resolve()
    if output.exists():
        raise FileExistsError(f"Use a fresh output directory: {output}")
    def put(rel, data):
        path = output / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(data, encoding="utf-8")
    def copy(src, dest):
        dest = output / dest
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)
    for name in CSS:
        s = (SOURCE / "css" / f"{name}.css").read_text(encoding="utf-8-sig")
        s = re.sub(r"@import\s+url\(['\"]?https?://[^;]+;", "", s)
        put(f"css/{name}.css", s)
    for name in SCRIPTS:
        s = (SOURCE / "js" / f"{name}.js").read_text(encoding="utf-8-sig")
        s = s.replace("localStorage", "demoStorage").replace("http://localhost:8000", "https://demo.invalid")
        s = re.sub(r"\bfetch\(", "demoFetch(", s)
        put(f"js/{name}.js", s)
    for file in ("core-questions.js", "demo-api.js"):
        copy(DEMO / file, "js/" + file)
    copy(DEMO / "demo.css", "css/demo.css")
    copy(SOURCE / "images/gaze-illustration.png", "images/gaze-illustration.png")
    for id in IDS:
        copy(DEMO / "charts" / f"demo-{id}.png", f"images/demo-{id}.png")
    pages = ["index.html", "html/results.html", "html/feedback.html", "html/feedback-view.html"]
    pages += [f"html/questions{c}/q{i+1}_{id}.html" for c in "ABCD" for i,id in enumerate(IDS)]
    for rel in pages:
        s = (SOURCE / rel).read_text(encoding="utf-8-sig").replace("localStorage", "demoStorage")
        prefix = "../" * (len(Path(rel).parts) - 1)
        inject = f'\n<link rel="stylesheet" href="{prefix}css/demo.css">\n<script src="{prefix}js/demo-api.js"></script>\n'
        if "</head>" not in s:
            raise ValueError(f"No head in {rel}")
        s = s.replace("</head>", inject + "</head>", 1)
        if rel == "index.html":
            s = s.replace("<strong>12</strong>", "<strong>4</strong>")
            s = s.replace("An experiment in visual attention and the way we understand data visualizations.", "Explore four experimental conditions using original example charts. This portfolio demo is not the validated Mini-VLAT assessment.")
        if rel == "html/results.html":
            s = s.replace("Enter participant ID", "Enter demo participant ID")
        put(rel, s)
    put(".nojekyll", "")
    print(f"Built {len(pages)} demo pages in {output}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    build(parser.parse_args().output)
