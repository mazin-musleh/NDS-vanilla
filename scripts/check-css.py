#!/usr/bin/env python3
"""Mechanical CSS checks for nds-css-audit — the counting half; the skill does the judging.

    python scripts/check-css.py            # fail on problems
    python scripts/check-css.py --report   # also list unread component tokens (info, never a failure)
    python scripts/check-css.py --unused   # rules no built page or JS uses, by size (candidates only)

Reads the BUILT CSS (_site/assets/css/*.min.css), so build first: that is the CSS
the browser gets, with nesting, mixins and loops already resolved. One check reads
SCSS source, because the file a declaration came from is gone after compiling.

  1. dangling   var(--x) with no fallback, and --x set nowhere (CSS, _js/, markup)
  2. fallback   var(--x, …) where --x sits on :root in the same bundle — never fires,
                and drifts silently when the token changes
  3. duplicate  the same property twice in one rule, both plain values (not a fallback pair)
  4. dark       a component file setting a global token inside @include dark — dark
                lives in the token file's own dark block (AGENTS.md "Invariant")
  5. important  !important on transform, opacity or filter: Chrome runs an animation on an
                !important property on the main thread only (the Panel slide, 2026-10-16)
  6. selector   anything but a pseudo-class after a pseudo-element (`::after > *`): the
                browser drops the whole rule without a word (v1.12.0 shipped one)
  7. size-knob  NDS writing a part's public size knob (--avatar-size, --btn-size, …): the knob
                is the author's, NDS writes the --_x-base under it
  8. list-step  a property a card or List size step writes that the nested card/list reset
                does not clear and a list does not set on itself: a list nested in an SM
                list would take the outer size (card-md)
  9. has-tail   "any child" after a :has() (`:has(…) > *`, `> :not(.x)`): Chrome then restyles
                the whole page on small DOM changes (home taps 2-3x slower, 2026-12-24)

The [data-state] tail check stays in check-data-state-tails.py (mkrelease runs it).
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS = sorted(glob.glob(os.path.join(ROOT, '_site', 'assets', 'css', '*.min.css')))
NESTING = ('media', 'supports', 'container', 'layer', 'scope')
NAME = r'--[\w-]+'
# Matched against the path inside the repo: a checkout under C:\tmp\ once skipped every source file.
SKIP = re.compile(r'(^|[\\/])(dist|tmp|_site|node_modules)[\\/]')
# The properties the compositor animates; an !important one runs on the main thread.
COMPOSITED = {'transform', 'translate', 'scale', 'rotate', 'opacity', 'filter', 'backdrop-filter'}
# Selector substring → why its !important is safe: a fixed value nothing animates.
IMPORTANT_OK = {
    '.nds-progress-circle svg': 'a fixed rotation; the ring animates its stroke, never the svg',
}
# Size knobs NDS never writes; `initial` only stops one inheriting (the button's own reset).
SIZE_KNOBS = re.compile(r'--(featuredicon-size|avatar-size|progress-size|star-size|chip-size|date-tile-width'
                        r'|tag-height|tag-fs|tag-padding-inline|btn-size|btn-gap|btn-indicator-size|btn-FS|btn-LH|feedback-size)$')
# The card and List size steps, the narrow list's, and the nested reset (built selectors).
_CARD = '.nds-card:not(.nds-modal,.nds-definition-list,.nds-stepper)'
LIST_STEPS = (f'{_CARD}.nds-sm,.nds-list.nds-sm', f'{_CARD}.nds-lg,.nds-list.nds-lg', ':where(.nds-list:not(.nds-sm,.nds-lg))>.nds-card')
LIST_KEEP = (':where(.nds-card .nds-card:not(.nds-list>*),.nds-card .nds-list)',)
# A pseudo-element (legacy one-colon forms too) followed by anything that is not a pseudo-class run.
AFTER_PSEUDO_ELEMENT = re.compile(r'(?:::[\w-]+|:(?:before|after|first-line|first-letter))(?![\w-])(?!(?:\(\))?(?::[\w-]+(?:\(\))?)*$)')


def rules(css):
    """Yield (prelude, body, nested_in_at_rule) for every style rule."""
    # The BOM too: it glued onto the first prelude and hid a leading :root block.
    css = re.sub(r'/\*.*?\*/', '', css.lstrip(chr(0xFEFF)), flags=re.S)
    stack, buf = [], []
    for c in css:
        if c == '{':
            prelude = ''.join(buf).strip()
            buf = []
            if prelude.startswith('@'):
                name = re.split(r'[\s(]', prelude[1:], maxsplit=1)[0].lower()
                stack.append(('at', name in NESTING))
            else:
                stack.append(('rule', prelude))
        elif c == '}':
            body = ''.join(buf)
            buf = []
            if stack:
                kind, val = stack.pop()
                if kind == 'rule':
                    yield val, body, any(k == 'at' for k, _ in stack)
        else:
            buf.append(c)


def decls(body):
    """Split a body on top-level ';' into (prop, value) pairs."""
    out, cur, depth = [], [], 0
    for c in body + ';':
        if c in '([':
            depth += 1
        elif c in ')]':
            depth -= 1
        if c == ';' and depth == 0:
            d = ''.join(cur).strip()
            cur = []
            if ':' in d:
                p, v = d.split(':', 1)
                out.append((p.strip(), v.strip()))
            continue
        cur.append(c)
    return out


def var_refs(value):
    """Yield (name, has_fallback) for every var() in a value, nested ones included."""
    for m in re.finditer(r'var\(\s*(' + NAME + r')\s*(,)?', value):
        yield m.group(1), bool(m.group(2))


def read(path):
    return open(path, encoding='utf-8').read()


def set_outside_css():
    """Custom-property names named in JS, and in JS or markup (setProperty, inline style)."""
    names, js = set(), set()
    globs = ['_js/*.js', '_js/**/*.js', '_includes/**/*.html', '_layouts/*.html', '**/*.md']
    for g in globs:
        for p in glob.glob(os.path.join(ROOT, g), recursive=True):
            if SKIP.search(os.path.relpath(p, ROOT)):
                continue
            names.update(re.findall(r"(" + NAME + r")\s*:", read(p)))
            names.update(re.findall(r"""['"`](""" + NAME + r""")['"`]""", read(p)))
            if p.endswith('.js'):
                js.update(re.findall(NAME, read(p)))
    return js, names


def scss_blocks(text, opener):
    """Yield the body of every `opener {…}` block in SCSS source."""
    text = re.sub(r'//[^\n]*|/\*.*?\*/', '', text, flags=re.S)
    for m in re.finditer(re.escape(opener) + r'\s*\{', text):
        depth, i = 1, m.end()
        while i < len(text) and depth:
            depth += {'{': 1, '}': -1}.get(text[i], 0)
            i += 1
        yield text[m.end():i - 1], text.count('\n', 0, m.start()) + 1


def dead_selector(prelude):
    """The first selector in a list the browser rejects for what follows a pseudo-element.
    ponytail: one known shape, not a full selector parser; add a parser dependency if
    another class of invalid selector ever ships."""
    flat = prelude
    while (nxt := re.sub(r'\([^()]*\)', '()', flat)) != flat:
        flat = nxt  # :is()/:where() arms are forgiving, and parens hold no pseudo-element we judge
    return next((s.strip() for s in flat.split(',') if AFTER_PSEUDO_ELEMENT.search(s.strip())), None)


def any_child_after_has(prelude):
    """The first selector whose last part names nothing, somewhere below a :has()."""
    flat = prelude
    while (nxt := re.sub(r'(:[\w-]+)?\([^()]*\)', lambda m: '§' if m[1] == ':has' else '', flat)) != flat:
        flat = nxt  # arguments go, a :has() leaves its mark
    for selector in flat.split(','):
        *above, last = re.split(r'[\s>+~]+', selector.strip())
        if any('§' in part for part in above) and re.fullmatch(r'\*?(:[\w-]+)*', last):
            return selector.strip().replace('§', ':has(…)')
    return None


def required_classes(selector):
    """Classes a selector cannot match without: those outside any parens, so
    :not(.x) and the arms of :is()/:where() never make a rule look unused."""
    out, depth = [], 0
    for m in re.finditer(r'[()]|\.(-?[_a-zA-Z][\w-]*)', selector):
        if m.group(0) == '(':
            depth += 1
        elif m.group(0) == ')':
            depth -= 1
        elif depth == 0:
            out.append(m.group(1))
    return out


def unused_report():
    """Rules whose every selector needs a class that no built page and no JS mentions.
    ponytail: name-level match; a JS 'nds-x-' + part prefix counts, but a consumer's
    runtime 'nds-' + size still reads as unused — candidates for a human, never an auto-delete."""
    import gzip
    used = set()
    for p in glob.glob(os.path.join(ROOT, '_site', '**', '*.html'), recursive=True):
        for attr in re.findall(r'class\s*=\s*"([^"]*)"', read(p)):
            used.update(attr.split())
    prefixes = set()
    for p in glob.glob(os.path.join(ROOT, '_js', '**', '*.js'), recursive=True):
        js = read(p)
        used.update(re.findall(r'[\w-]+', js))
        # 'nds-calendar-day-' + part builds the name at runtime: its prefix counts as use.
        prefixes.update(re.findall(r'(nds-[\w-]+-)[\'"]\s*\+', js))
    used.update(k for path in CSS for k in re.findall(r'\.(nds-[\w-]+)', read(path))
                if k.startswith(tuple(prefixes)))
    groups, total = {}, []
    for path in CSS:
        bundle = os.path.basename(path)
        if bundle == 'nds-icons.min.css':
            continue  # one class per glyph, consumer-picked
        for prelude, body, _ in rules(read(path)):
            sels, depth, cur = [], 0, []
            for c in prelude + ',':
                depth += c in '([' and 1 or c in ')]' and -1 or 0
                if c == ',' and depth == 0:
                    sels.append(''.join(cur)); cur = []
                else:
                    cur.append(c)
            missing = [next((k for k in required_classes(s) if k not in used), None) for s in sels]
            if all(missing):
                text = f'{prelude}{{{body}}}'
                total.append(text)
                groups.setdefault((bundle, missing[0]), []).append(text)
    # A class a doc page names but never renders is API without a demo, not dead CSS.
    docs = set()
    for p in glob.glob(os.path.join(ROOT, '*', '*.md')) + glob.glob(os.path.join(ROOT, '*.md')):
        if not SKIP.search(os.path.relpath(p, ROOT)):
            docs.update(re.findall(r'[\w-]+', read(p)))
    raw = ''.join(total)
    print(f'unused-rule candidates: {len(total)} rules, {len(raw)} B raw, ~{len(gzip.compress(raw.encode()))} B gzip (alone; less in place)')
    for (bundle, cls), texts in sorted(groups.items(), key=lambda kv: -sum(map(len, kv[1]))):
        tag = 'named in docs, no demo' if cls in docs else 'NOWHERE outside its SCSS'
        print(f'{sum(map(len, texts)):6d} B  {len(texts):3d} rules  .{cls}  ({bundle}) — {tag}')


def list_step_drift(css):
    """Properties a List step writes that nothing resets for a nested list."""
    step, keep = set(), set()
    for prelude, body, _ in rules(css):
        props = {p for p, _ in decls(body) if p.startswith('--')}
        if prelude in LIST_STEPS:
            step |= props
        elif prelude in LIST_KEEP:
            keep |= props
    return sorted(step - keep)


def main():
    if not CSS:
        sys.exit('No built CSS in _site/assets/css — build first.')
    if '--unused' in sys.argv:
        return unused_report()
    problems, declared, used, root_tokens = [], set(), {}, {}

    for path in CSS:
        bundle = os.path.basename(path)
        root_tokens[bundle] = set()
        for prelude, body, nested in rules(read(path)):
            on_root = not nested and ':root' in [s.strip() for s in prelude.split(',')]
            if bad := dead_selector(prelude):
                problems.append(('selector', bundle, prelude, f'{bad} — only a pseudo-class may follow a pseudo-element; the browser drops this whole rule'))
            if tail := any_child_after_has(prelude):
                problems.append(('has-tail', bundle, prelude, f'{tail} — Chrome restyles the whole page on small DOM changes; name the child, or move the rule out of the :has()'))
            seen = {}
            for prop, value in decls(body):
                if SIZE_KNOBS.match(prop) and value != 'initial':
                    problems.append(('size-knob', bundle, prelude, f'{prop}: {value} — write --_{prop[2:]}-base; the knob is the author\'s'))
                if prop.startswith('--'):
                    declared.add(prop)
                    if on_root:
                        root_tokens[bundle].add(prop)
                for name, fb in var_refs(value):
                    used.setdefault(name, []).append((bundle, prelude, fb))
                if not prop.startswith('--'):
                    plain = '(' not in value and not value.startswith('-') and not re.search(r'[sdl]v[hwib]|cq', value)
                    if prop in seen and seen[prop][1] and plain:
                        problems.append(('duplicate', bundle, prelude, f'{prop}: {seen[prop][0]} then {value}'))
                    seen[prop] = (value, plain)
                    if prop in COMPOSITED and '!important' in value and not any(s in prelude for s in IMPORTANT_OK):
                        problems.append(('important', bundle, prelude, f'{prop}: {value} — an animation on it runs on the main thread; win on specificity instead'))

    main_css = os.path.join(ROOT, '_site', 'assets', 'css', 'nds-main.min.css')
    for name in list_step_drift(read(main_css)) if os.path.exists(main_css) else ():
        problems.append(('list-step', 'nds-main.min.css', name, 'a List step a nested list keeps from its outer list: add it to card-md'))

    # The 2022 browser floor (guides/get-started.md): both fail silently in an older browser.
    for path in glob.glob(os.path.join(ROOT, '_site', 'assets', 'css', '*.min.css')):
        name, css = os.path.basename(path), read(path)
        for query in sorted(set(re.findall(r'@media[^{]*\bwidth\s*[<>][^{]*|@media[^{]*[<>]=?\s*width[^{]*', css))):
            problems.append(('media-range', name, query, 'Safari before 16.4 drops the whole block; use min-width / max-width'))
        for body in re.findall(r'\{([^{}]*)\}', css):
            for prop in re.findall(r'(?:^|;)\s*(mask(?:-image)?)\s*:', body):
                if f'-webkit-{prop}:' not in body:
                    problems.append(('mask', name, body[:80], f'{prop} with no -webkit-{prop}: Chrome before 120 paints a solid box; use @include {prop}()'))

    js_only, outside = set_outside_css()
    for name, sites in sorted(used.items()):
        if name not in declared and name not in outside:
            for bundle, prelude, fb in sites:
                if not fb:
                    problems.append(('dangling', bundle, prelude, f'var({name}) is set nowhere'))
        for bundle, prelude, fb in sites:
            if fb and name in root_tokens.get(bundle, ()):
                problems.append(('fallback', bundle, prelude, f'var({name}, …) — {name} is on :root in this bundle'))

    tokens = set()
    for p in glob.glob(os.path.join(ROOT, '_sass', 'tokens', '*.scss')):
        tokens.update(re.findall(r'^\s*(' + NAME + r')\s*:', read(p), flags=re.M))
    for p in sorted(glob.glob(os.path.join(ROOT, '_sass', 'components', '*.scss')) + glob.glob(os.path.join(ROOT, '_sass', 'layout', '*.scss'))):
        rel = os.path.relpath(p, ROOT).replace(os.sep, '/')
        for body, line in scss_blocks(read(p), '@include dark'):
            for name in sorted(set(re.findall(r'(' + NAME + r')\s*:', body)) & tokens):
                problems.append(('dark', rel, f'L{line}', f'{name} is a global token — re-bind it in its tier file\'s dark block'))

    seen_lines = set()
    for kind, where, sel, why in problems:
        key = (kind, where, sel[:150], why)
        if key in seen_lines:
            continue
        seen_lines.add(key)
        print(f'[{kind}] {where}  {sel[:150]}\n    {why}')

    if '--report' in sys.argv:
        comp = set(re.findall(r'^\s*(' + NAME + r')\s*:', read(os.path.join(ROOT, '_sass', 'tokens', '_components.scss')), flags=re.M))
        unread = sorted(n for n in comp if n not in used and n not in js_only)
        print(f'\n== unread component tokens ({len(unread)}) — published API, judge by family, not by count')
        for n in unread:
            print('  ' + n)

    if seen_lines:
        sys.exit(f'{len(seen_lines)} CSS problem(s).')
    print(f'css: clean — {len(declared)} custom properties, {len(used)} read, {len(CSS)} bundles')


if __name__ == '__main__':
    main()
