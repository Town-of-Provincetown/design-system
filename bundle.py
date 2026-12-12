"""Build a single HTML document containing the SVGs, fonts and licenses."""

from pathlib import Path
from base64 import b64encode
import json
import re

folder = Path(__file__).resolve().parent
assets = folder / "assets"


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


def inline(match):
    code = (folder / match[1]).read_text()
    if match[1] == "workshop.js":
        code = (
            "const embeddedArt="
            + json.dumps(art)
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
