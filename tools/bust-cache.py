"""Stamp local CSS/JS links with a content version (desk.css?v=abc123) so browsers fetch the new file
after every change instead of a stale saved copy. Run before committing: python3 tools/bust-cache.py
The deploy workflow also runs it, so a forgotten run still ships fresh links."""
import hashlib, os, re, glob

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ASSETS = ['desk.css', 'config.js', 'intro.js', 'terminal.js']
ver = {a: hashlib.sha1(open(a, 'rb').read()).hexdigest()[:8] for a in ASSETS if os.path.exists(a)}
for page in glob.glob('*.html'):
    s = open(page).read()
    new = s
    for a, v in ver.items():
        new = re.sub(r'((?:href|src)=")' + re.escape(a) + r'(?:\?v=[0-9a-f]+)?(")', r'\g<1>' + a + '?v=' + v + r'\2', new)
    if new != s:
        open(page, 'w').write(new)
        print('stamped', page)
