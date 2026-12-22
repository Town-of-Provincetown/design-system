"""Build a single HTML document containing the SVGs, fonts and licenses."""

from pathlib import Path
from base64 import b64encode
import hashlib
import json
import re

folder = Path(__file__).resolve().parent
assets = folder / "assets"
fixtures = folder / "fixtures"


def load_pinned_examples():
    pin_path = fixtures / "catalog-pin.json"
    pin = json.loads(pin_path.read_text(encoding="utf-8"))
    if pin.get("release_version") != "v1.0.0" or pin.get("canonical_edition") != "2026-12-14.1":
        raise ValueError(f"Unexpected catalog pin release/edition in {pin_path}")
    out = next(o for o in pin["outputs"] if o["id"] == "demo.workshop")
    ex_path = folder / out["path"]
    raw_bytes = ex_path.read_bytes()
    actual_sha = hashlib.sha256(raw_bytes).hexdigest()
    if actual_sha != out["sha256"]:
        raise ValueError(f"{ex_path}: sha256 {actual_sha} != pinned {out['sha256']}")
    rows = json.loads(raw_bytes.decode("utf-8"))
    if not rows or any(not r.get("synthetic") or r.get("is_official_requirement") for r in rows):
        raise ValueError(f"{ex_path}: all rows must set synthetic=true and is_official_requirement=false")
    return pin, rows


catalog_pin, catalog_examples = load_pinned_examples()


def data(path, mime):
    return "data:" + mime + ";base64," + b64encode(path.read_bytes()).decode()


css = (folder / "styles.css").read_text()
for f in assets.glob("*.woff2"):
    css = css.replace("assets/" + f.name, data(f, "font/woff2"))
art = {p.stem: data(p, "image/svg+xml") for p in sorted(assets.glob("*.svg"))}
licenses = "\n".join(
    f.stem + "\n" + f.read_text() for f in sorted(assets.glob("*.txt"))
)
html = (folder / "index.html").read_text()
html = html.replace('<script src="kit/v1/tool.js"></script>', '')
html = html.replace('<script src="embed.js" data-page="workshop"></script>', '')
html = html.replace('href="explorer/"', 'href="https://town-of-provincetown.github.io/design-system/explorer/"')
html = html.replace('href="review/"', 'href="https://town-of-provincetown.github.io/design-system/review/"')


html = html.replace('<script src="system.js"></script>', '')


def inline(match):
    code = (folder / match[1]).read_text()
    if match[1] == "workshop.js":
        code = (
            "const embeddedArt="
            + json.dumps(art)
            + ";\nconst catalogPin="
            + json.dumps(catalog_pin)
            + ";\nconst catalogExamples="
            + json.dumps(catalog_examples)
            + ";\n"
            + code.replace("assets/${t.art}.svg", "${embeddedArt[t.art]}").replace(
                "assets/${themes[i].art}.svg", "${embeddedArt[themes[i].art]}"
            )
        )
    return "<script>" + code + "</script>"


html = re.sub(
    r'<link rel="stylesheet" href="styles.css"\s*/?>',
    lambda m: "<style>" + css + "</style>",
    html,
)
html = re.sub(r'<script src="([a-z]+.js)"></script>', inline, html)
html = html.replace("</body>", "<!--\n" + licenses + "\n-->\n</body>")
(folder / "dist").mkdir(exist_ok=True)
(folder / "dist" / "Provincetown.html").write_text(html)

# The explorer also works offline, with the same generated tokens as the site.
explorer = folder / "explorer"
study = (explorer / "index.html").read_text()
study = study.replace('<script src="../system.js"></script>', '')
study = study.replace('<script src="../kit/v1/tool.js"></script>', '')
study = study.replace('<script src="../embed.js" data-page="explorer"></script>', '')
study_css = (folder / "tokens.css").read_text() + (explorer / "style.css").read_text()
study_css = study_css.replace("../assets/inter.woff2", data(assets / "inter.woff2", "font/woff2"))
study = study.replace('<link rel="stylesheet" href="../tokens.css">', '')
study = study.replace('<link rel="stylesheet" href="style.css">', '<style>' + study_css + '</style>')
study = study.replace('href="../"', 'href="https://town-of-provincetown.github.io/design-system/"')
study = re.sub(r'<script src="([./a-z]+\.js)"></script>',
               lambda m: '<script>' + (explorer / m[1]).read_text() + '</script>', study)
study += '\n<!--\n' + (assets / 'inter.txt').read_text() + '\n-->\n'
(folder / 'dist' / 'Explorer.html').write_text(study)
