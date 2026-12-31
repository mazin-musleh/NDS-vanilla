# Prints every option panel of the Arabic doc pages as a visitor sees it, with the English beside it:
# a word that is fine in _data/ar/options.yml can be wrong above or below the others on its panel.
#   bundle exec jekyll build -d tmp/ar-build
#   python scripts/ar-option-panels.py tmp/ar-build > tmp/ar-panels.txt
# `?` is a chip in the mixed row «المزيد».
import re,glob,html,sys
sys.stdout.reconfigure(encoding='utf-8')
for f in sorted(glob.glob((sys.argv[1] if len(sys.argv) > 1 else '_site') + '/ar/*/*.html')):
    s=open(f,encoding='utf-8').read()
    if 'data-builder-option' not in s: continue
    t=re.search(r'<title>([^|<]*)',s).group(1).strip()
    print(f'\n## {t}')
    last=None
    for m in re.finditer(r'<button[^>]*data-builder-option="([^"]*)"[^>]*>.*?</button>',s,re.S):
        g,o=[html.unescape(x) for x in m[1].split('|',1)]
        o=re.sub(r'\s*\((?!any).*$','',o)
        lab=html.unescape(re.sub(r'<[^>]+>','',m[0])).strip()
        h=re.search(r'data-hint="([^"]*)"',m[0]); r=re.search(r'data-reason="([^"]*)"',m[0])
        if g!=last:
            before=s[max(0,m.start()-900):m.start()]
            heads=re.findall(r'>([^<>\n]*[^\s<>][^<>\n]*)<',before[before.rfind('</button>')+1:] if '</button>' in before else before)
            print(f'- [{g}] {html.unescape(heads[-1]).strip() if heads else "?"}'); last=g
        print(f'    {lab}  <{o}>'+(f'  | {html.unescape(h[1])}' if h else '')+(f'  | off: {html.unescape(r[1])}' if r else ''))
