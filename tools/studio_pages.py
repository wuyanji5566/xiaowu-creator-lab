"""Attach studio styles to Halo output without rewriting the article text."""
from pathlib import Path
import re
def style_pages(root):
    home = (root/'index.html').read_text(encoding='utf8')
    posters = dict(re.findall(r'<a class="still" href="([^"]+)"[^>]*><img [^>]*src="([^"]+)"', home))
    count = 0
    for path in root.rglob('*.html'):
        page = path.read_text(encoding='utf8')
        if 'class="site-header container"' not in page:
            continue
        if '/studio/inner.css' not in page:
            page = page.replace('</head>', '<link rel="stylesheet" href="/studio/inner.css">\n</head>')
        if path == root/'about.html' and 'id="workshop"' not in page:
            entry = (root/'studio/workshop.html.inc').read_text('utf8')
            page = page.replace('<h2>六项相互连接的能力</h2>',entry+'<h2>六项相互连接的能力</h2>',1)
        poster = posters.get('/'+path.relative_to(root).as_posix())
        if poster:
            page = re.sub('<video(?![^>]*poster=)', '<video poster="'+poster+'"',page)
        path.write_bytes(page.encode('utf8'))
        count += 1
    print('Studio pages',count)
if __name__=='__main__':
    style_pages(Path(__file__).resolve().parents[1])
