#!/usr/bin/env python3
"""Put the live site's source together: main, minus what the latest release does not have yet.

    python .github/live-site.py v2.4.0            # what waits for the next release, and why
    python .github/live-site.py v2.4.0 _live      # write that source tree to _live/
    python .github/live-site.py --self-check

PRODUCT is what a release ships, so it always comes from the release. Every other file comes from main, but a page
or an include waits while it is stamped with a version not released yet, or uses something the release lacks.
A file that waits is the release's own copy; with none, it is left out, and _plugins/unreleased.rb takes it off the lists.
Uncommitted changes count, new files only once staged. Here and not in scripts/: a push that touches only scripts/ does not deploy.
"""
import hashlib
import io
import json
import os
import posixpath
import re
import subprocess
import sys
import tarfile

# Event packs and the theme list are here because their styles are built from _sass/; the data files describe the release's own code.
PRODUCT = ('_sass/', '_js/', 'assets/', 'docs-assets/events/', '_data/themes.yml', '_data/hgi.yml', '_data/i18n.json', '_data/migrations.yml')
# Taken from the published NDS IQ tag (jekyll.yml).
NDS_IQ = ('_includes/NDS-IQ',)
IQ_GUIDES = ('guides/integration-quality.md', 'ar/guides/integration-quality.md')
IQ_ROW = re.compile(r'^[ \t]*<tr><td>v([\d.]+)</td>.*</tr>\r?\n', re.M)
UNUSED = ('.', 'scripts/', 'tmp/')
TEXT = re.compile(r'\.(md|html|js|scss|yml|json|rb|txt|xml)$')

# _plugins/arabic_docs.rb holds the same pull pattern.
PULL = re.compile(r'''^\{%-?\s*en\s+(#?[\w-]+)(?:\s+(["']).+?\2)?\s*-?%\}[ \t]*$''', re.M)
SAMPLE = re.compile(r'<script\b.*?</script>|^(```|~~~).*?^\1', re.S | re.M)
SECTION = re.compile(r'^<section id="([^"]+)"', re.M)
INCLUDE = re.compile(r'\{%-?\s*include\s+([\w./-]+)')
STAMP = re.compile(r'''^(?:since|updated): *["']?([\w.]+)|include since\.html v=["']([\w.]+)''', re.M)
NAME = re.compile(r'\bnds:[a-z][\w:-]*|\bnds-[a-z][\w-]*|\bdata-[a-z][\w-]*|(?<![\w-])--[a-z][\w-]*|\bNDS\.\w+(?:\.\w+)*')
REFS = (re.compile(r'\]\(([^)\s]+)'), re.compile(r'\b(?:href|src|poster)="([^"]+)"'),
        re.compile(r'''\bdata-[\w-]+="((?:\.\.?)?/[^"]+)"'''), re.compile(r'''url\(['"]?([^'")]+)'''))
FILTERED = re.compile(r'''\{\{-?\s*['"]([^'"]+)['"]\s*\|\s*(?:relative|absolute)_url''')


def git(*args):
    return subprocess.run(['git', '-c', 'core.autocrlf=false', *args], check=True, capture_output=True).stdout


def tree(ref):
    with tarfile.open(fileobj=io.BytesIO(git('archive', ref))) as tar:
        return {e.name: tar.extractfile(e).read() for e in tar if e.isfile() and not e.name.startswith(UNUSED)}


def texts(files):
    return {p: raw.decode('utf8', 'ignore').replace('\r\n', '\n') for p, raw in files.items() if TEXT.search(p) and '.min.' not in p}


def is_page(path):
    return path.endswith(('.md', '.html')) and path[0] != '_' and not re.match(r'[A-Z]', path)


def number(version):
    return tuple(int(n) if n.isdigit() else 0 for n in version.lstrip('v').split('.'))


def ahead(text, tag):
    """A stamp the release does not reach: "2.4.x", or "2.5.0" while v2.4.0 is the latest."""
    for found in STAMP.finditer(text):
        version = found[1] or found[2]
        if version[:1].isdigit() and ('x' in version or number(version) > number(tag)):
            return version
    return None


def sections(text):
    """What an Arabic page can pull: section names, and `#id` for one demo."""
    ids = SECTION.findall(SAMPLE.sub(lambda m: m[0].replace('<', ' '), text))
    prefix = next((i[:-len('overview')] for i in ids if i.endswith('-overview')), '')
    demos = {'#' + i for i in re.findall(r'<script type="text/html"[^>]*\sid="([^"]+)"', text)}
    return {i[len(prefix):] if i.startswith(prefix) else i for i in ids} | demos


def names(text):
    # A script reads data-foo-bar as dataset.fooBar.
    read = {'data-' + re.sub('[A-Z]', lambda m: '-' + m[0].lower(), n) for n in re.findall(r'\bdataset\.([a-z]\w*)', text)}
    return {name.rstrip('-:.') for name in NAME.findall(text)} | read


def refs(text):
    found = {ref for pattern in REFS for ref in pattern.findall(text)}
    for srcset in re.findall(r'srcset="([^"]+)"', text):
        found |= {part.split()[0] for part in srcset.split(',') if part.strip()}
    found = {ref for ref in found if '{' not in ref and not re.match(r'[a-z][a-z+.-]*:|//|#', ref)}
    return found | {'/' + ref.lstrip('/') for ref in FILTERED.findall(text)}


def targets(path, ref):
    """The files a link can mean."""
    ref = re.split(r'[?#]', ref)[0]
    full = posixpath.normpath(ref.lstrip('/') or '.') if ref.startswith('/') else \
        posixpath.normpath(posixpath.join(posixpath.dirname(path), ref))
    base = re.sub(r'\.html$', '', full)
    return {full, base + '.md', base + '/index.md', base + '.html', re.sub(r'\.css$', '.scss', full)}


def pick(main, release, tag, files=None, shipped=None):
    """{path: why it waits}, given the text files of main and of the release, and every path in each."""
    files, shipped = files or set(main), shipped or set(release)
    known = set().union(*(names(t) for t in release.values()))
    # ponytail: a class SCSS builds with `&-name` is not seen here; the page's stamp covers it.
    new = set().union(*(names(t) for p, t in main.items() if p.startswith(('_sass/', '_js/')))) - known
    held = {}

    def reason(path, gone):
        text = main[path]
        if (version := ahead(text, tag)) and is_page(path):
            return f'stamped {version}'
        ours = {n for n in names(text) if n in new or n.startswith('NDS.') and n not in known}
        if ours:
            return f'uses {", ".join(sorted(ours)[:3])}'
        for name in INCLUDE.findall(text):
            if '_includes/' + name in gone:
                return f'includes {name}, which waits too'
        for ref in sorted(refs(text)):
            if targets(path, ref) & gone and not targets(path, ref) & (files - gone):
                return f'points at {ref}, which waits too'
        # The Arabic page takes its technical parts from the English one.
        english = path[3:] if path.startswith('ar/') else None
        if english in gone:
            return 'its English page waits'
        # Both languages change together. A first Arabic page has no released copy to show, so it goes live on its own.
        if english in held and path in shipped:
            return 'its English page waits'
        source = (release if english in held else main).get(english)
        lost = {m[1] for m in PULL.finditer(text)} - sections(source) if source else ()
        return f'pulls {", ".join(sorted(lost))}, not in the live English page' if lost else None

    can_wait = [p for p in sorted(main) if (is_page(p) or p.startswith(('_includes/', '_layouts/'))) and not p.startswith(NDS_IQ + PRODUCT)]
    # A file that waits can be what another one links to or pulls from, so repeat until nothing changes.
    while True:
        gone = {p for p in files if (p in held or p.startswith(PRODUCT)) and p not in shipped}
        more = {p: why for p in can_wait if p not in held and (why := reason(p, gone))}
        for path, text in main.items():
            # The release's Arabic page, when main's waits, must still find its parts.
            twin = release.get('ar/' + path, '') if 'ar/' + path in {**held, **more} else ''
            if path not in {**held, **more} and (lost := {m[1] for m in PULL.finditer(twin)} - sections(text)):
                more[path] = f'the live Arabic page still pulls {", ".join(sorted(lost))}'
        if not more:
            return held
        held |= more


def build(main, release, held):
    """The live source tree {path: bytes}, and the pages left out of it."""
    live = {p: raw for p, raw in main.items() if not p.startswith(PRODUCT) and p not in held}
    live |= {p: raw for p, raw in release.items() if p.startswith(PRODUCT) or p in held}
    # An older copy can use an include or a picture main has deleted since.
    queue = [p for p in held if p in release]
    while queue:
        path = queue.pop()
        text = texts({path: release[path]}).get(path, '')
        for need in {'_includes/' + n for n in INCLUDE.findall(text)} | {t for r in refs(text) for t in targets(path, r) if t.startswith('docs-assets/')}:
            if need in release and need not in live:
                live[need] = release[need]
                queue.append(need)
    return live, sorted(p for p in held if p not in release)


def published_rows(guide, rules):
    """The NDS IQ guide without the history rows of a revision not published yet."""
    latest = number(re.search(r'instructions v([\d.]+)', rules)[1])
    return IQ_ROW.sub(lambda m: m[0] if number(m[1]) <= latest else '', guide)


def url(path, raw):
    link = re.search(rb'^permalink: *["\']?([^"\'\s]+)', raw, re.M)
    return link[1].decode() if link else '/' + re.sub(r'(^|/)index$', r'\1', re.sub(r'\.(md|html)$', '', path))


def main(tag, out=None):
    main_files, release = tree(git('stash', 'create').decode().strip() or 'HEAD'), tree(tag)
    held = pick(texts(main_files), texts(release), tag, set(main_files), set(release))
    live, left_out = build(main_files, release, held)
    for path in IQ_GUIDES:
        live[path] = published_rows(live[path].decode('utf8'), live['_includes/NDS-IQ.md'].decode('utf8')).encode('utf8')
    for path, why in sorted(held.items()):
        note = f'{path} {"is left out" if path in left_out else "stays as released"}: {why}'
        print(f'::notice title=Waits for the next release::{note}' if os.environ.get('GITHUB_ACTIONS') else note)
    print(f'{len(held)} files wait, {len(left_out)} of them left out; the live site has {len(live)} files.')
    if not out:
        return
    if os.path.exists(out):
        sys.exit(f'{out} exists. Delete it first: a file left in it would go live.')
    for path, raw in live.items():
        full = os.path.join(out, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, 'wb') as f:
            f.write(raw)
    version = tag.lstrip('v')
    # The asset stamp moves with the release and the site's own scripts, not with every push: visitors keep their cache.
    scripts = b''.join(raw for p, raw in sorted(live.items()) if p.startswith(('assets/', '_sass/', 'docs-assets/js/', 'docs-assets/events/')))
    config = {'version': version, 'latest_release': version, 'asset_ver': f'{version}.{hashlib.sha1(scripts).hexdigest()[:8]}',
              'left_out': [url(p, main_files[p]) for p in left_out if is_page(p)]}
    with open(os.path.join(out, '_live.yml'), 'w', encoding='utf8') as f:
        json.dump(config, f)  # JSON is YAML


def self_check():
    page = ('since: "1.0.0"\nupdated: "2.4.0"\n<section id="btn-overview">\n<script type="text/html" id="a"><section id="no">\n</script>\nText\n'
            '</section>\n<section id="btn-api">\n</section>\n')
    release = {'components/x.md': page, 'components/y.md': page, '_includes/a.html': 'nds-btn', '_layouts/page.html': '{% include a.html %}',
               '_js/nds-x.js': 'NDS.X.open data-old', '_sass/_x.scss': '.nds-btn', 'index.md': 'Home'}
    code = {'_js/nds-x.js': "NDS.X.open data-old data-fresh el.dataset.fooBar", '_sass/_x.scss': '.nds-btn .nds-fresh { --fresh-size: 1px }'}

    def waits(changes, old=None, tag='v2.4.0'):
        return pick({**release, **code, **changes}, {**release, **(old or {})}, tag)

    def why(text, path='components/x.md', **more):
        return waits({path: text, **{k.replace('__', '/') + '.md': v for k, v in more.items()}}).get(path, 'live')

    assert sections(page) == {'overview', 'api', '#a'}
    assert waits({}) == {}
    # Content is free: words, samples, links, pictures, names only the site uses.
    for text in ('Fixed `nds-btn` [y](y) ![n](../docs-assets/new.webp)', '`data-collection` {{ site.data.newthing }}', '[typo](nowhere)'):
        assert why(page.replace('Text', text)) == 'live', text
    assert why(page.replace('id="no"', 'id="yes"')) == 'live'
    assert why('A new page', 'guides/new.md') == 'live'
    # Stamps, on any page.
    for stamp in ('2.4.x', '2.5.0', '2.4.1', '2.10.0', '3.0.0'):
        assert why(page.replace('2.4.0', stamp)) == f'stamped {stamp}', stamp
    for stamp in ('2.4.0', '2.3.9', '1.10.0'):
        assert why(page.replace('2.4.0', stamp)) == 'live', stamp
    assert why('Text {% include since.html v="2.4.x" %}', 'examples/z.md') == 'stamped 2.4.x'
    assert waits({'components/x.md': page.replace('2.4.0', '2.5.0')}, tag='v2.5.0') == {}
    # No stamp, but it uses what the release lacks.
    for name in ('nds-fresh', 'data-fresh', 'data-foo-bar', '--fresh-size', 'NDS.X.brandNew'):
        assert why(page.replace('Text', f'`{name}`')) == f'uses {name}', name
        assert why(f'<i {name}>', '_includes/a.html') == f'uses {name}', name
    # What waits takes along what depends on it, and only when the release has no copy to show.
    new = page.replace('2.4.0', '2.4.x')
    assert why(page.replace('Text', '[n](new)'), components__new=new).startswith('points at new')
    assert why(page.replace('Text', "{{ '/components/new' | relative_url }}"), components__new=new).startswith('points at /components/new')
    assert why(page.replace('Text', '[y](y)'), components__y=new) == 'live'
    held = waits({'_includes/n.html': 'nds-fresh', '_layouts/page.html': '{% include n.html %}', 'index.md': '{%- include n.html %}'})
    assert set(held) == {'_includes/n.html', '_layouts/page.html', 'index.md'}, held
    # Arabic pages.
    arabic = 'ar/components/x.md'
    assert why('{% en #a %}\n{% en api "x" %}', arabic) == 'live'
    assert why('{% en api %}', arabic, components__x=new) == 'live'
    assert why('{% en parts %}', arabic, components__x=new.replace('btn-api', 'btn-parts')).startswith('pulls parts')
    assert why('x', 'ar/components/new.md', components__new=new) == 'its English page waits'
    old = {arabic: '{% en api %}'}
    both = {'components/x.md': new, arabic: 'New behavior in words'}
    assert waits(both, old)[arabic] == 'its English page waits' and arabic not in waits(both)
    assert waits({arabic: 'Fixed'}, old) == {}
    renamed = {'components/x.md': page.replace('btn-api', 'btn-parts'), arabic: '{% en parts %}\n`data-fresh`'}
    assert waits(renamed, old)['components/x.md'].startswith('the live Arabic page')
    # The tree: product from the release, the rest from main, and what an older copy still needs.
    raw = lambda files: {p: t.encode() for p, t in files.items()}
    then = raw({**release, 'components/x.md': '{% include gone.html %}', '_includes/gone.html': '{% include deep.html %}', '_includes/deep.html': ''})
    now = raw({**release, **code, 'components/x.md': new, 'components/new.md': new, 'assets/js/new.js': ''})
    live, left_out = build(now, then, pick(texts(now), texts(then), 'v2.4.0'))
    assert left_out == ['components/new.md'] and 'components/new.md' not in live and 'assets/js/new.js' not in live
    assert live['_js/nds-x.js'] == then['_js/nds-x.js'] and live['components/x.md'] == then['components/x.md']
    assert {'_includes/gone.html', '_includes/deep.html'} <= set(live)
    rows = '  <tr><td>v4.10</td><td>new</td></tr>\n  <tr><td>v4.2</td><td>now</td></tr>\n  <tr><td>v0.10</td><td>old</td></tr>\n'
    assert published_rows(rows, '# NDS IQ (instructions v4.2)') == rows.split('\n', 1)[1]
    assert published_rows(rows, '# NDS IQ (instructions v4.10)') == rows
    assert url('ar/components/index.md', b'x\npermalink: /ar/components/\n') == '/ar/components/' and url('a/b.md', b'') == '/a/b' and url('a/index.md', b'') == '/a/'
    print('live-site: self-check passed')


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    sys.stdout.reconfigure(newline='\n', encoding='utf8')
    self_check() if sys.argv[1] == '--self-check' else main(*sys.argv[1:])
