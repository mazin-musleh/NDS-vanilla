#!/usr/bin/env python3
"""Package the release template zip that ships as the GitHub Release asset.

    python scripts/mkrelease.py              # full: build, clean, format, zip
    python scripts/mkrelease.py --no-build   # reuse the existing _site
    python scripts/mkrelease.py --preview 2.0.0   # a field rig's zip before the release (scripts/rig.py)

scripts/check-release-guards.py proves the NDS-IQ guards (check_rules) still fire —
run it after touching verify() or the sentences it keys on.

Output: dist/nds-vanilla-template-v<version>.zip, laid out as

    nds-vanilla-template-v<version>/
        CHANGELOG.md
        LICENSE
        NDS-INDEX.md       — the agent's map: each need to this release's files
        nds-verify.mjs     — the consumer's browser check, every page and state
        README.md         — human signpost: read-only reference, start at the guide
        _site/             — the built HTML template (incl. guides/get-started.html,
                             the adoption guide)

No _source/ tree ships: the consumer populates NDS_ROOT/_source/ from the tag's
auto-generated Source code zip, per NDS-INDEX.md's Install section. The
paths it will hold are still checked here, against the repo working tree — the
tag captures that tree, so a rename there dead-ends the consumer's copy.

The two post-build passes are what separate a template from the hosted site:

  baseurl_cleaner   rewrites /NDS-vanilla/... to depth-relative paths. Without
                    it every asset 404s the moment a consumer drops the folder
                    into their own project.
  html_compressor   reformats the HTML consumers actually read (CI never runs
                    it, so it only happens here).

Python rather than .mjs because zipfile is stdlib — Node would need a new
dependency to write a zip.
"""

import argparse
import glob
import html
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Docs-site files that must not ship inside a consumer template: an internal
# scratch page, a test page, an internal note, and SEO files pointing at the hosted origin.
EXCLUDE = {
    'playground.html',
    'sample-nav.html',
    'TOKEN-MIGRATION.md',
    'llms.txt',
    'robots.txt',
    'sitemap.xml',
}


def run(cmd):
    print('  $ ' + cmd)
    subprocess.run(cmd, cwd=ROOT, shell=True, check=True)


def read_version():
    with open(os.path.join(ROOT, '_config.yml'), encoding='utf8') as f:
        for line in f:
            m = re.match(r'^version:\s*(\S+)', line)
            if m:
                v = m.group(1)
                if 'x' in v or v.endswith('-dev'):
                    sys.exit(f'_config.yml version is "{v}" — finalize it to a real number first.')
                return v
    sys.exit('No version: line in _config.yml')


def stage(version):
    dist = os.path.join(ROOT, 'dist')
    pkg = os.path.join(dist, f'nds-vanilla-template-v{version}')
    if os.path.exists(pkg):
        shutil.rmtree(pkg)
    os.makedirs(pkg)

    site = os.path.join(ROOT, '_site')
    if not os.path.isdir(site):
        sys.exit('_site not found — drop --no-build, or run the build first.')
    shutil.copytree(site, os.path.join(pkg, '_site'),
                    ignore=lambda d, names: EXCLUDE if d == site else set())

    # NDS-INDEX.md maps an agent's needs to this release's files; the rules name none.
    for f in ('CHANGELOG.md', 'LICENSE', 'NDS-INDEX.md'):
        shutil.copy2(os.path.join(ROOT, f), pkg)

    # README.md is a human signpost only; nds-verify.mjs runs both browser passes (NDS-INDEX.md, Verify).
    for f in ('README.md', 'nds-verify.mjs'):
        shutil.copy2(os.path.join(ROOT, 'scripts', 'release-template', f), pkg)
    # The rules file is deliberately NOT shipped. It versions independently of
    # the template, so a copy frozen at the release cut goes stale the moment the
    # next revision lands — and a runner that finds two copies has to work out
    # which one wins. The rules already answer that (compare raw main against the
    # project-root copy), so the safe move is to not ship the second copy at all.
    return dist, pkg


def zip_up(dist, pkg, version):
    out = os.path.join(dist, f'nds-vanilla-template-v{version}.zip')
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for root, dirs, files in os.walk(pkg):
            for name in dirs + files:
                p = os.path.join(root, name)
                arc = os.path.relpath(p, dist).replace(os.sep, '/')
                z.write(p, arc + '/' if os.path.isdir(p) else arc)
    return out


def check_rules(block, name='_includes/NDS-IQ.md'):
    """The rules file's own text checks. verify() runs them on the published
    copy; publish-iq.py runs them on the draft before it publishes.
    Returns the heading's revision ("4.0")."""
    if '{%' in block or '{{' in block:
        sys.exit(f'{name} contains literal Liquid delimiters — it is a Jekyll '
                 'include (topbar + guide render it), so the build parses them and dies.')
    # An installed copy accepts an update only when line 1 starts with this.
    if not block.startswith('# NDS IQ'):
        sys.exit(f'{name} line 1 does not start with "# NDS IQ" — every installed copy would reject it.')
    # Display only — nothing compares it. The pattern takes the decimal so it
    # can't stop at the "v0" of "v0.8" and match a stamp that isn't there.
    m = re.search(r'instructions v([\d.]+)', block.split('\n', 1)[0])
    if not m:
        sys.exit(f'{name} heading has no "instructions v<N>" stamp.')
    # The rules name NO template version, anywhere: they read the runtime's own
    # banner and fetch matching-version references, so they run on any release.
    # Nothing sweeps this file, so a literal that creeps in is prose that goes
    # stale on the next release with nothing to catch it.
    stray = sorted(set(re.findall(r'\d+\.\d+\.\d+', block)))
    if stray:
        sys.exit(f'{name} names {stray}. The rules are version-agnostic by design '
                 f'— they read the runtime banner instead — so a template version literal is a '
                 f'regression. Reword the sentence to name no release.')

    # The rules hold no release facts: paths, classes and APIs change per release and
    # live in NDS-INDEX.md and the docs. The anchor block and URLs are exempt.
    prose = re.sub(r'https?://\S+', '', re.sub(r'```markdown.*?```', '', block, flags=re.S))
    facts = sorted(set(re.findall(r'_source/|_site/|\bnds-[a-z][\w-]*|\bNDS\.[A-Z]\w*', prose)))
    if facts:
        sys.exit(f'{name} names release facts {facts}. Route them through '
                 f'NDS-INDEX.md or the docs instead.')

    # Every consumer NDS-PLAN.md opens with the plan stamp, which is how a
    # later session recognizes a plan these rules produced. It carries no
    # version — nothing compares it — so presence is the whole check.
    if 'Managed by NDS IQ' not in block:
        sys.exit(f'{name} lost its "Managed by NDS IQ" plan-stamp line — '
                 'consumer plan files are opened with it.')

    # Every 1.x template (no NDS-INDEX.md) is served only by this redirect to the frozen IQv3.2.
    if 'refs/tags/IQv3.2/_includes/NDS-IQ.md' not in block:
        sys.exit(f'{name} lost its IQv3.2 redirect — templates with no NDS-INDEX.md '
                 'would get rules that cannot serve them.')

    # The canonical anchor text lives INSIDE the file (Install section); both
    # a first install and a pasted-block migration copy the anchor from there.
    # These literals appear ONLY inside the anchor code block — a string the
    # surrounding prose also uses would keep passing after the anchor lost it.
    for canon in ('- `NDS_ROOT` = `.nds/`',
                  '- `NDS_ASSETS` = `public/assets/`',
                  'Do no NDS work before that read.',
                  'Never write `.nds-*` markup from memory'):
        if canon not in block:
            sys.exit(f'{name} anchor canon lost its line: {canon!r}')
    return m.group(1)


def verify(out, version, rules=None):
    """Fail loudly if a pass silently didn't happen."""
    z = zipfile.ZipFile(out)
    names = z.namelist()
    root = f'nds-vanilla-template-v{version}/'

    leaked = sorted(n for n in names if os.path.basename(n) in EXCLUDE)
    if leaked:
        sys.exit(f'Excluded files present in the zip: {leaked}')

    index = z.read(root + '_site/index.html').decode('utf8', 'ignore')
    # A handful of absolute URLs are legitimate (canonical, og:url). Asset
    # references are not — the cleaner leaves none behind on href=/src=.
    absolute = len(re.findall(r'(?:href|src)="/NDS-vanilla/', index))
    if absolute:
        sys.exit(f'baseurl_cleaner did not run: {absolute} absolute asset paths in index.html')

    changelog = z.read(root + 'CHANGELOG.md').decode('utf8', 'ignore')
    if f'## [{version}]' not in changelog:
        sys.exit(f'CHANGELOG.md has no [{version}] section.')

    # The rules read a bundle's Version: line to pick its docs; only a js_processor.rb run after the bump writes it.
    stale = sorted(os.path.basename(n) for n in names
                   if n.startswith(root + '_site/assets/js/') and n.endswith('.min.js')
                   and (m := re.search(rb'Version: (\S+)', z.read(n)[:400])) and m.group(1).decode() != version)
    if stale:
        sys.exit(f'Bundle banners do not say {version}: {stale}. Run ruby _plugins/js_processor.rb.')

    # Anchor files for the canon NDS-INDEX.md routes reads to. The _source/ ones no
    # longer ship — the consumer populates them from the tag's source zip — so
    # they are checked against the repo working tree the tag captures. Strip the
    # prefix: _source/ was a straight copy of these repo-root folders, and the
    # source zip reproduces them under its own wrapper folder.
    for anchor in ('_source/_js/nds-core.js', '_source/_sass/_mixins.scss',
                   '_source/_data/catalog.yml',
                   '_source/components/multiselect.md',
                   '_source/templates/form-template.md',
                   '_source/examples/console-demo.md',
                   '_source/utilities/copy.md', '_source/core/request.md', '_source/layout/section.md',
                   '_source/ui-shell/head.md'):
        rest = anchor[len('_source/'):]
        if not os.path.exists(os.path.join(ROOT, rest)):
            sys.exit(f'Missing from the repo tree: {rest} — the rules point _source/ reads at '
                     f'it, and the tag the consumer populates from carries this tree.')

    # A missing copy in stage() would silently ship an incomplete zip.
    for anchor in ('README.md', 'NDS-INDEX.md', 'nds-verify.mjs', '_site/guides/get-started.html',
                   '_site/guides/integration-quality.html'):
        if root + anchor not in names:
            sys.exit(f'Missing from zip: {anchor}')

    # arabic_docs.rb leaves out a page it cannot build and lets the build pass; a release must not.
    for folder in ('foundations', 'components', 'ui-shell', 'layout', 'utilities', 'core'):
        for page in glob.glob(f'ar/{folder}/*.md', root_dir=ROOT):
            page = page.replace(os.sep, '/')
            if root + '_site/' + page[:-3] + '.html' not in names:
                sys.exit(f'{page} was left out of the build: see "Arabic docs:" in the build log')

    # Every in-scope _js/ file opens with its public-surface banner — that's
    # what the consumer's LLM reads instead of grepping the source. A missing
    # or drifted banner would ship silently.
    banners = subprocess.run('node scripts/check-banners.mjs --all', cwd=ROOT,
                             shell=True, capture_output=True, text=True)
    if banners.returncode:
        sys.exit('check-banners.mjs --all failed:\n' + banners.stdout + banners.stderr)

    # The JS rules and the naming rules: a finding is decided, so it fails; a verify line is left to read.
    for flag in ('', ' --names'):
        js = subprocess.run('node scripts/check-js-rules.mjs' + flag, cwd=ROOT,
                            shell=True, capture_output=True, text=True)
        if js.returncode:
            sys.exit(f'check-js-rules.mjs{flag} failed:\n' + '\n'.join(
                l for l in js.stdout.splitlines() if l.startswith('finding')) + js.stderr)

    # The shared [data-state] invalidation set only grows silently: one new
    # `[data-state] … td` rule taxes every state write on every container.
    tails = subprocess.run('python scripts/check-data-state-tails.py', cwd=ROOT,
                           shell=True, capture_output=True, text=True)
    if tails.returncode:
        sys.exit('check-data-state-tails.py failed:\n' + tails.stdout + tails.stderr)

    # Dangling var(), dead fallbacks, duplicate declarations: invisible until a mode breaks.
    css = subprocess.run('python scripts/check-css.py', cwd=ROOT,
                         shell=True, capture_output=True, text=True)
    if css.returncode:
        sys.exit('check-css.py failed:\n' + css.stdout + css.stderr)

    # The word packs and the docs' Word List are built from _i18n/ and the scripts' English; an edit
    # that skipped the build ships a stale pack, and a word with no Arabic shows English.
    words = subprocess.run('node scripts/check-i18n.mjs', cwd=ROOT,
                           shell=True, capture_output=True, text=True)
    if words.returncode:
        sys.exit('check-i18n.mjs failed:\n' + words.stdout + words.stderr)

    # A pack's inline <style> wins over its fresh .min.css, so a pack not rebuilt
    # after an SCSS change ships the old look.
    packs = subprocess.run('python scripts/check-event-css.py', cwd=ROOT,
                           shell=True, capture_output=True, text=True)
    if packs.returncode:
        sys.exit('check-event-css.py failed:\n' + packs.stdout + packs.stderr)

    # head.md prints the inline critical gate and head script as canonical markup a consumer
    # copies into their own <head>. It is a hand-maintained copy of what
    # _includes/critical-inline.html compiles from _sass/_fold.scss, so it can
    # drift — and it silently had, shipping a gate missing the dark-mode brand
    # rule. Compare the doc's block against the one the site actually serves.
    def _rules(css):
        # Comments first: the served gate is minified and carries none, the doc
        # copy groups its rules under headings, and an unstripped comment glues
        # itself onto the next selector and reads as a difference.
        css = re.sub(r'\s+', ' ', re.sub(r'/\*.*?\*/', '', css, flags=re.S))
        # Whole rules, not selectors alone — a changed value (a reserved height,
        # an overlay alpha) keeps its selector, and comparing selectors would
        # wave it through. Punctuation is de-spaced so the doc's formatting and
        # the minified original normalize to the same string.
        return {re.sub(r'\s*([,>{:;])\s*', r'\1', r).strip().rstrip(';}') + '}'
                for r in re.findall(r'[^{}]+\{[^{}]*\}', css)}

    live_page = z.read(root + '_site/index.html').decode('utf8')
    doc_page = z.read(root + '_site/ui-shell/head.html').decode('utf8')
    live_head = live_page[:live_page.find('</head>')]
    # The code block docs_canon.rb writes after the head-setup canon.
    i = doc_page.find('id="head-setup"')
    doc_code = html.unescape(re.search(r'<code class="lang-html code">(.*?)</code>', doc_page[i:], re.S).group(1)) if i > -1 else ''
    live_m = re.search(r'<style>(.*?)</style>', live_head, re.S)
    doc_m = re.search(r'<style>(.*?)</style>', doc_code, re.S)
    if not live_m or not doc_m:
        sys.exit('Critical gate: could not locate the inline gate in index.html '
                 'or the head-setup code block in ui-shell/head.html.')
    live_r = _rules(live_m.group(1))
    doc_r = _rules(doc_m.group(1))
    if live_r != doc_r:
        missing = sorted(live_r - doc_r)
        extra = sorted(doc_r - live_r)
        sys.exit('Critical gate in ui-shell/head.md has drifted from the one the '
                 'site serves. Regenerate it from the rendered <style> block.\n'
                 + ''.join(f'  missing from the doc: {s}\n' for s in missing)
                 + ''.join(f'  in the doc only:      {s}\n' for s in extra))

    # The inline script too: a consumer copies it, and a hash covers its bytes.
    live_s = re.search(r'<script>\s*(\(function.*?)</script>', live_head, re.S)
    doc_s = re.search(r'<script>\s*(\(function.*?)</script>', doc_code, re.S)
    if not live_s or not doc_s or re.sub(r'\s', '', live_s.group(1)) != re.sub(r'\s', '', doc_s.group(1)):
        sys.exit('Head script in ui-shell/head.md has drifted from _includes/head-inline-scripts.html. '
                 'Copy it from the served head.')

    # accessibility.md prints the FAB and the built panel for consumers to copy; both are hand copies.
    def _markup(s):
        return re.sub(r'\s+', ' ', re.sub(r'<!--.*?-->|\{%-? comment -?%\}.*?\{%-? endcomment -?%\}', '', s, flags=re.S)).replace('> <', '><').strip()
    def _read(p):
        with open(os.path.join(ROOT, p), encoding='utf8') as f:
            return f.read()
    a11y_doc = _read('ui-shell/accessibility.md')
    def _canon(cid):
        m = re.search(r'<script type="text/html" id="' + cid + r'"[^>]*>(.*?)</script>', a11y_doc, re.S)
        return _markup(m.group(1)) if m else ''
    built = re.search(r'return `(<dialog.*?</dialog>)`', _read('_js/nds-accessibility.js'), re.S).group(1)
    if _canon('a11y-panel') != _markup('<template class="nds-panel-template">' + re.sub(r'\$\{[^}]*\bside\b[^}]*\}', 'end', built) + '</template>'):
        sys.exit('Custom Panel in ui-shell/accessibility.md has drifted from buildPanelMarkup() in '
                 '_js/nds-accessibility.js. Copy it from there.')
    if _canon('a11y-fab') != _markup(_read('_includes/accessibility-panel.html')):
        sys.exit('FAB in ui-shell/accessibility.md has drifted from _includes/accessibility-panel.html.')

    # The rules file's checks run against the PUBLISHED copy: the one the
    # guides render and raw main serves.
    rules = rules or os.path.join(ROOT, '_includes', 'NDS-IQ.md')
    with open(rules, encoding='utf8') as f:
        block = f.read()
    rev = check_rules(block, os.path.relpath(rules, ROOT).replace(os.sep, '/'))
    # A warning, not a stop: the draft may run ahead on purpose. Publishing after the build ships the old rules.
    with open(os.path.join(ROOT, '_includes', 'NDS-IQ-draft.md'), encoding='utf8') as f:
        if f.read() != block:
            print(f'\n  WARNING: the NDS IQ draft differs from the published v{rev}. If this release '
                  'ships new rules, run python scripts/publish-iq.py --apply first, then build again.')

    guides = {}
    for name in ('get-started', 'integration-quality'):
        with open(os.path.join(ROOT, 'guides', f'{name}.md'), encoding='utf8') as f:
            guides[name] = html.unescape(f.read())

    # BOTH guides render the include, and both are in the zip's link graph.
    # Checking only one lets the other lose the entire rulebook silently.
    for name, text in guides.items():
        if 'include NDS-IQ.md' not in text:
            sys.exit(f'guides/{name}.md no longer includes NDS-IQ.md — the rules file is not rendered.')
        guide_html = z.read(f'{root}_site/guides/{name}.html').decode('utf8', 'ignore')
        if f'instructions v{rev}' not in guide_html:
            sys.exit(f'Built guides/{name}.html lacks "instructions v{rev}" — the rendered '
                     'version stamp is missing or stale.')

    # Every literal path the rules, guides and README reference must exist —
    # a doc rename otherwise ships a prompt pointing the consumer's LLM at a
    # dead path, and it invents instead (the exact failure the guide
    # prevents). Placeholder/glob refs (<name>, *) are skipped.
    readme = z.read(root + 'README.md').decode('utf8', 'ignore')
    index = z.read(root + 'NDS-INDEX.md').decode('utf8', 'ignore')
    refs = re.findall(r'NDS_ROOT/([^\s`)\]]+)', block + ''.join(guides.values()))
    # The rules' Reference index writes bare `_source/...` / `_site/...` paths
    # with no NDS_ROOT prefix, so the prefixed pattern alone never saw the one
    # section whose entire job is naming paths.
    refs += re.findall(r'`((?:_site|_source)/[^`]*)`', block + readme + index)
    refs = {p for p in refs if '<' not in p and '*' not in p}
    # The index's Images line names runtime files by their NDS_ASSETS path.
    refs |= {'_site/assets/' + p for p in re.findall(r'`(img/[^`]+)`', index)}

    # _source/ is populated from the tag, not shipped, so its refs resolve
    # against the repo tree (same prefix-strip as the anchors above), and only
    # what the index's Sources line copies reaches the consumer.
    copied = re.findall(r'`([^`]+)`', re.search(r'^- \*\*Sources:\*\*.*into `_source/`:(.*)$', index, re.M).group(1))
    dead_src = sorted({p for p in refs if p.startswith('_source/') and p != '_source/'
                       and (not os.path.exists(os.path.join(ROOT, p[len('_source/'):].rstrip('/')))
                            or not any((p[len('_source/'):].rstrip('/') + '/').startswith(c + '/') for c in copied))})
    if dead_src:
        sys.exit(f'References point at _source/ paths missing from the repo tree or the index Sources line: {dead_src}')

    dead = sorted({p for p in refs if not p.startswith('_source/')
                   and root + p not in names
                   and root + p.rstrip('/') + '/' not in names})
    if dead:
        sys.exit(f'Guide references point at paths missing from the zip: {dead}')

    print(f'\n  {len([n for n in names if not n.endswith("/")])} files, '
          f'{os.path.getsize(out) / 1048576:.1f} MB')
    print(f'  {out}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--no-build', action='store_true', help='reuse the existing _site')
    ap.add_argument('--preview', metavar='VERSION',
                    help='a field rig zip before the release: named VERSION, no version guard, no verify')
    args = ap.parse_args()

    version = args.preview or read_version()
    if not args.preview:
        for f in ('package.json', 'package-lock.json'):
            with open(os.path.join(ROOT, f), encoding='utf8') as fh:
                if json.load(fh).get('version') != version:
                    sys.exit(f'{f} version is not {version}: bump it with _config.yml.')
    print(f'\nPackaging v{version}\n')

    if not args.no_build:
        run('bundle exec jekyll build')
    run('ruby _plugins/baseurl_cleaner.rb')
    run('ruby _plugins/html_compressor.rb')

    dist, pkg = stage(version)
    out = zip_up(dist, pkg, version)
    shutil.rmtree(pkg)
    if args.preview:
        # verify() gates a release: its CHANGELOG section and published rules do not exist yet.
        print(f'  Preview: {out}\n')
        return
    verify(out, version)
    print('  Publish:  gh release create v%s "%s" --verify-tag --title "<title>" --notes-file <notes.md>\n' % (version, out))


if __name__ == '__main__':
    main()
