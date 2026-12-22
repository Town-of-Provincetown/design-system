"""Build a portable, offline copy of a screen review for the Actions artifact."""
from pathlib import Path
from base64 import b64encode
import json
import sys

def pack(folder):
    root = folder.parent
    report = json.loads((folder/'report.json').read_text())
    html = (folder/'index.html').read_text()
    html = html.replace('<script src="../kit/v1/tool.js"></script>', '')
    html = html.replace('<script src="../embed.js" data-page="review"></script>', '')
    html = html.replace('<script src="../system.js"></script>', '')
    css = (root/'tokens.css').read_text() + (folder/'style.css').read_text()
    font = b64encode((root/'assets/inter.woff2').read_bytes()).decode()
    css = css.replace('../assets/inter.woff2','data:font/woff2;base64,'+font)
    html = html.replace('<link rel="stylesheet" href="../tokens.css">','')
    html = html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    images = {}
    for screen in report['screens']:
        for view in screen['views'].values():
            if 'image' in view:
                path = view['image']
                images[path] = 'data:image/webp;base64,'+b64encode((folder/path).read_bytes()).decode()
    payload = json.dumps(dict(images=images,report=report),separators=(',',':')).replace('<',r'\u003c')
    embedded = '<script type="application/json" id="town-report">'+payload+'</script>'
    html = html.replace('<script src="review.js"></script>',embedded+'<script>'+(folder/'review.js').read_text()+'</script>')
    (root/'Screen-review.html').write_text(html+'\n<!--\n'+(root/'assets/inter.txt').read_text()+'\n-->')

if __name__ == '__main__':
    pack(Path(sys.argv[1]))
