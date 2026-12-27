#!/usr/bin/env python3
"""List the doc pages the live site takes from main ahead of a release.

    python .github/live-pages.py v2.4.0        # paths on stdout, held pages and why on stderr
    python .github/live-pages.py --self-check

The live site is the release's build. An English page goes live when only its text changed: `updated:`
and the canons match the release's. An Arabic page takes its technical parts from the live English page,
so it goes live on its own. Either one waits while it names or links to something the release lacks.
Here and not in scripts/: a push that touches only scripts/ does not deploy.
"""
import io
import os
import posixpath
import re
import subprocess
import sys
import tarfile

# _plugins/arabic_docs.rb holds the same folders and the same pull pattern.
DIRS = ('foundations', 'components', 'ui-shell', 'layout', 'utilities', 'core')
PULL = re.compile(r'''^\{%-?\s*en\s+(#?[\w-]+)(?:\s+(["']).+?\2)?\s*-?%\}[ \t]*$''', re.M)
CANON = re.compile(r'<script type="text/html".*?</script>', re.S)
SAMPLE = re.compile(r'<script\b.*?</script>|^(```|~~~).*?^\1', re.S | re.M)
SECTION = re.compile(r'^<section id="([^"]+)"', re.M)
INCLUDE = re.compile(r'\{%-?\s*include\s+([\w./-]+)')
# What a page can name that a release may lack: classes, attributes, events, custom properties, the JS API, site data.
NAME = re.compile(r'\bnds:[a-z][\w:-]*|\bnds-[a-z][\w-]*|\bdata-[a-z][\w-]*|(?<![\w-])--[a-z][\w-]*|\bNDS\.\w+(?:\.\w+)*|\bsite\.\w+(?:\.\w+)*')
REFS = (re.compile(r'\]\(([^)\s]+)'), re.compile(r'\b(?:href|src|poster)="([^"]+)"'),
        re.compile(r'''\bdata-[\w-]+="((?:\.\.?)?/[^"]+)"'''), re.compile(r'''url\(['"]?([^'")]+)'''))
FILTERED = re.compile(r'''\{\{-?\s*['"]([^'"]+)['"]\s*\|\s*(?:relative|absolute)_url''')


def git(*args):
    return subprocess.run(['git', *args], check=True, capture_output=True).stdout


def clean(raw):
    return raw.decode('utf8', 'ignore').replace('\r\n', '\n')


def read(path):
    with open(path, encoding='utf8') as f:
        return f.read()


def stamp(text):
    found = re.search(r'^updated: *"?([^"\s]+)', text, re.M)
    return found and found[1]


def sections(text):
    """What an Arabic page can pull: section names, and `#id` for one demo."""
    ids = SECTION.findall(SAMPLE.sub(lambda m: m[0].replace('<', ' '), text))
    prefix = next((i[:-len('overview')] for i in ids if i.endswith('-overview')), '')
    demos = {'#' + i for i in re.findall(r'<script type="text/html"[^>]*\sid="([^"]+)"', text)}
    return {i[len(prefix):] if i.startswith(prefix) else i for i in ids} | demos


def names(text):
    return {name.rstrip('-:.') for name in NAME.findall(text)}


def refs(text):
    found = {ref for pattern in REFS for ref in pattern.findall(text)}
    for srcset in re.findall(r'srcset="([^"]+)"', text):
        found |= {part.split()[0] for part in srcset.split(',') if part.strip()}
    found = {ref for ref in found if '{' not in ref and not re.match(r'[a-z][a-z+.-]*:|//|#', ref)}
    return found | {'/' + ref.lstrip('/') for ref in FILTERED.findall(text)}


def exists(path, ref, files):
    ref = re.split(r'[?#]', ref)[0]
    full = posixpath.normpath(ref.lstrip('/') or '.') if ref.startswith('/') else \
        posixpath.normpath(posixpath.join(posixpath.dirname(path), ref))
    base = re.sub(r'\.html$', '', full)
    return full == '.' or bool({full, base + '.md', base + '/index.md', base + '.html'} & files)


def lacks(path, text, old, files, known):
    """The first thing this text adds that the live site will not have, or None. `old` is the release's text."""
    for ref in sorted(refs(text) - refs(old)):
        if not exists(path, ref, files):
            return f'points at {ref}, not live yet'
    for name in sorted(set(INCLUDE.findall(text)) - set(INCLUDE.findall(old))):
        if '_includes/' + name not in files:
            return f'includes {name}, not in the release'
    new = names(text) - names(old) - known
    return f'names {", ".join(sorted(new)[:3])}, not in the release' if new else None


def changed(text, release):
    """Why this English page is more than a text fix, or None."""
    if release is None:
        return 'new page'
    if stamp(text) != stamp(release):
        return f'component changed (updated: {stamp(release)} -> {stamp(text)})'
    if CANON.findall(text) != CANON.findall(release):
        return 'code sample changed, updated: did not'
    return None


def pick(pages, release, shipped, known):
    """(live paths, {held path: why}) for main's pages {path: text}, given the release's {path: text}."""
    held = {}
    english = {p for p in pages if not p.startswith('ar/')}
    for path in english:
        reason = changed(pages[path], release.get(path))
        if reason:
            held[path] = reason
    # A page held here can be what another one links to or pulls from, so repeat until nothing changes.
    while True:
        live = {p for p in pages if p not in held}
        text = {**{p: t for p, t in release.items()}, **{p: pages[p] for p in live}}
        files = shipped | live
        before = len(held)
        for path in sorted(live):
            reason = lacks(path, pages[path], release.get(path, ''), files, known)
            if not reason and path in english:
                # The release's own Arabic page stays when main's is held, and must still find its sections.
                twin = text.get('ar/' + path, '')
                lost = {m[1] for m in PULL.finditer(twin)} - sections(pages[path])
                if lost and pages[path] != release[path]:
                    reason = f'the live Arabic page still pulls {", ".join(sorted(lost))}'
            elif not reason:
                source = text.get(path[3:])
                if source is None:
                    reason = 'its English page is not live'
                else:
                    lost = {m[1] for m in PULL.finditer(pages[path])} - sections(source)
                    if lost:
                        reason = f'pulls {", ".join(sorted(lost))}, not in the live English page'
            if reason:
                held[path] = reason
                break
        if len(held) == before:
            return sorted(p for p in live if pages[p] != release.get(p)), held


def main(tag):
    tree = {}
    with tarfile.open(fileobj=io.BytesIO(git('archive', tag))) as tar:
        for entry in tar:
            if entry.isfile():
                small = re.search(r'\.(md|html|js|scss|yml|json)$', entry.name) and '.min.' not in entry.name
                tree[entry.name] = clean(tar.extractfile(entry).read()) if small else ''
    known = set().union(*(names(text) for text in tree.values()))
    listed = re.search(r'SITE_FILES: >-\n(.*?)\n    steps:', read('.github/workflows/jekyll.yml'), re.S)[1].split()
    shipped = set(tree) | {f for f in clean(git('ls-files', '-co', '--exclude-standard', '--', *listed)).split('\n') if f and os.path.exists(f)}

    pages, release = {}, {}
    for folder in (*DIRS, *('ar/' + d for d in DIRS)):
        for name in os.listdir(folder) if os.path.isdir(folder) else ():
            if name.endswith('.md') and name != 'index.md':
                pages[f'{folder}/{name}'] = read(f'{folder}/{name}')
    for path, text in tree.items():
        folder, name = posixpath.split(path)
        if folder.removeprefix('ar/') in DIRS and name.endswith('.md') and name != 'index.md':
            release[path] = text

    live, held = pick(pages, release, shipped, known)
    for path, reason in sorted(held.items()):
        print(f'waits: {path}: {reason}', file=sys.stderr)
    for path in live:
        print(path)


def self_check():
    page = ('updated: "2.4.0"\n<section id="btn-overview">\n<script type="text/html" id="a"><section id="no">\n</script>\nText\n'
            '</section>\n<section id="btn-api">\n</section>\n')
    release = {'components/x.md': page, 'components/y.md': page}
    files = {*release, 'docs-assets/a.webp', '_includes/a.html', 'ar/guides/start.md'}
    known = {'nds-btn'}

    def why(path='components/x.md', **pages):
        text = {k.replace('__', '/') + '.md': v for k, v in pages.items()}
        live, held = pick({**release, **text}, release, files, known)
        return held.get(path) or ('live' if path in live else 'same')

    assert sections(page) == {'overview', 'api', '#a'}
    assert why('ar/components/x.md', ar__components__x='{% en #a %}') == 'live'
    assert why('ar/components/x.md', ar__components__x='{% en #b %}').startswith('pulls #b')
    assert why() == 'same'
    assert why(components__x=page.replace('Text', 'Fixed `nds-btn` [y](../components/y#api) [y](y) ![a](../docs-assets/a.webp)')) == 'live'
    assert why(components__x=page.replace('2.4.0', '2.4.x')).startswith('component changed')
    assert why(components__x=page.replace('id="no"', 'id="yes"')).startswith('code sample')
    for bad in ('`data-brandnew`', '`NDS.X.y()`', '`--new-knob`', '{{ site.data.newthing }}'):
        assert why(components__x=page.replace('Text', bad)).startswith('names'), bad
    for bad in ('[n](../components/new)', '[n](new)', '<img src="../docs-assets/new.webp">', "{{ '/new' | relative_url }}",
                '<img srcset="../docs-assets/a.webp 1x, ../docs-assets/b.webp 2x">', '<a data-ipv-full="../docs-assets/c.webp">'):
        assert why(components__x=page.replace('Text', bad)).startswith('points at'), bad
    assert why(components__x=page.replace('Text', '{%- include b.html %}')).startswith('includes')

    arabic = '{% en api "x" %}\n[s](../guides/start) [y](../components/y) [z](../../components/y)'
    assert why('ar/components/x.md', ar__components__x=arabic, ar__components__y='{%- en api -%}') == 'live'
    assert why('ar/components/x.md', ar__components__x=arabic).startswith('points at ../components/y')
    assert why('ar/components/x.md', ar__components__x='{% en api %}', components__x=page.replace('2.4.0', '2.4.x')) == 'live'
    assert why('ar/components/x.md', ar__components__x='{% en parts %}', components__x=page.replace('2.4.0', '2.4.x').replace('btn-api', 'btn-parts')).startswith('pulls parts')
    assert why('ar/components/new.md', ar__components__new='x', components__new=page) == 'its English page is not live'
    release['ar/components/x.md'] = '{% en api %}'
    renamed = page.replace('btn-api', 'btn-parts')
    assert why(components__x=renamed, ar__components__x='{% en parts %}\n`data-brandnew`').startswith('the live Arabic page')
    print('live-pages: self-check passed')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(newline='\n', encoding='utf8')
    self_check() if sys.argv[1] == '--self-check' else main(sys.argv[1])
