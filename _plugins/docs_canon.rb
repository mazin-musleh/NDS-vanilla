# frozen_string_literal: true

# Doc canon blocks — `<script type="text/html" data-canon>` on a doc page holds a component's
# markup once. This hook writes its options, preview and code block into the built
# HTML. Build time, not a JS stamp: the fold gate paints content before deferred scripts run,
# so a JS stamp jumped the page (0.46 cold-load CLS). _js/nds-docs.js only wires the toolbar.
# Runs on Pages via the Actions workflow; restart `jekyll serve` after editing this file.
require 'cgi'

module DocsCanon
  CANON_RE = %r{<script type="text/html"([^>]*)>(.*?)</script>}m
  # Knobs only, scoped to the skeleton section classes (nds-doc-{name}). `.nds-doc-icons`: the icon catalog's copy tiles. `.nds-doc-swatch`, `-bar`, `-sample`, `-ramps`: the token catalog's previews.
  # `.nds-doc-en`: English sentences beside the demos of an Arabic page (arabic_docs.rb).
  DOC_STYLE = '.nds-doc-en :is(.nds-section-head,.nds-section-body)>:is(p,h3,ul,ol){direction:ltr}' \
              '.nds-doc-features .nds-definition-list{--max-col:2;--mid-col:1;--min-col:1;--dl-icon-size:24px;--row-gap:24px;--col-gap:32px}' \
              '.nds-doc-features .nds-list{--max-col:2;--mid-col:1;--min-col:1}' \
              '.nds-doc-variants .nds-table{--min-width:900px}' \
              '.nds-grid.nds-doc-icons{--max-col:4;--min-col:2;--row-gap:var(--spacing-lg);--col-gap:var(--spacing-lg)}' \
              '.nds-grid.nds-doc-icons .nds-btn{--btn-width:100%;--btn-height:auto;--btn-gap:var(--spacing-md);--btn-FS:var(--typo-text-xs-FS);flex-direction:column;white-space:normal;padding-block:var(--spacing-2xl);word-break:break-word}' \
              '.nds-grid.nds-doc-icons .nds-label{text-align:center;white-space:normal}' \
              '.nds-grid.nds-doc-icons .nds-icon{font-size:24px}' \
              '.nds-doc-swatch{display:inline-block;inline-size:40px;block-size:24px;border-radius:var(--radius-sm);box-shadow:inset 0 0 0 1px var(--border-neutral-secondary);vertical-align:middle}' \
              '.nds-doc-radius{background:var(--background-primary-light);box-shadow:inset 0 0 0 1px var(--border-primary)}' \
              '.nds-doc-shadow{background:var(--background-card)}' \
              '.nds-doc-bar{display:inline-block;block-size:12px;background:var(--background-primary);vertical-align:middle}' \
              '.nds-doc-sample{white-space:nowrap}' \
              '.nds-doc-table{inline-size:100%;min-inline-size:0}' \
              '.nds-doc-table .nds-table{--min-width:720px}' \
              '.nds-doc-ramps{display:grid;gap:var(--spacing-xl);inline-size:100%}' \
              '.nds-doc-steps{display:grid;grid-template-columns:repeat(auto-fill,minmax(48px,1fr));gap:var(--spacing-xs);margin-block-start:var(--spacing-xs)}' \
              '.nds-doc-step{display:grid;gap:var(--spacing-xxs);text-align:center;font-size:var(--typo-text-xs-FS)}' \
              'button.nds-doc-swatch{display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;cursor:pointer;font-size:16px;color:var(--colors-base-black)}' \
              'button.nds-doc-swatch:is(:hover,:focus-visible,[data-status]){--_swatch-mark:1}' \
              'button.nds-doc-swatch .nds-icon{opacity:var(--_swatch-mark,0)}' \
              '.nds-doc-swatch.nds-doc-ondark.nds-copy{color:var(--colors-base-white)}' \
              '.nds-doc-step .nds-doc-swatch{inline-size:100%}' \
              '.nds-doc-name{display:inline-flex;align-items:center;gap:var(--spacing-xs);font-size:var(--typo-text-sm-FS);line-height:var(--typo-text-sm-LH);font-weight:var(--font-weight-medium);color:var(--text-display);overflow-wrap:anywhere}' \
              '.nds-doc-name .nds-btn{--btn-size:24px}' \
              '.nds-doc-value{font-size:var(--typo-text-xs-FS);line-height:var(--typo-text-xs-LH);color:var(--text-secondary-paragraph)}' \
              '.nds-doc-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:var(--spacing-xl);inline-size:100%}' \
              '.nds-doc-tile{display:grid;gap:var(--spacing-xs);align-content:start;justify-items:start}' \
              '.nds-doc-tile .nds-doc-swatch{inline-size:100%;block-size:48px}' \
              '.nds-doc-tile .nds-doc-radius{block-size:64px}' \
              '.nds-doc-elevation{inline-size:100%;padding:var(--spacing-3xl);border-radius:var(--radius-md);background:var(--background-surface-sunken)}' \
              '.nds-doc-elevation .nds-doc-swatch{block-size:96px}' \
              '.nds-doc-ruler{display:grid;grid-template-columns:auto auto 1fr;gap:var(--spacing-sm) var(--spacing-lg);align-items:center;inline-size:100%}' \
              '.nds-doc-specimen{display:grid;gap:var(--spacing-2xl);inline-size:100%}' \
              '.nds-doc-size,.nds-doc-face{display:grid;gap:var(--spacing-xs)}' \
              '.nds-doc-size .nds-doc-sample{display:block;overflow:hidden;text-overflow:ellipsis;color:var(--text-display)}' \
              '.nds-doc-glyph{font-size:var(--typo-display-2xl-FS);line-height:var(--typo-display-2xl-LH);color:var(--text-display)}' \
              '.nds-doc-alphabet{font-size:var(--typo-text-lg-FS);line-height:var(--typo-text-lg-LH);overflow-wrap:anywhere}' \
              '.nds-doc-weights{display:grid;grid-template-columns:auto 1fr;gap:var(--spacing-sm) var(--spacing-lg);align-items:baseline}' \
              '.nds-doc-weight{font-size:var(--typo-display-sm-FS);line-height:var(--typo-display-sm-LH);color:var(--text-display)}' \
              '[data-builder-group]{--divider-line-start:24px}' \
              '.nds-chip[data-builder-option][aria-disabled]{pointer-events:auto}' \
              '.nds-doc-grid{--_grid-line:color-mix(in srgb,var(--divider-color) 50%,transparent);background-image:linear-gradient(var(--_grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--_grid-line) 1px,transparent 1px);background-size:24px 24px;background-position:right 12px top 12px}' \
              ':is(html[dir="ltr"],.ltr) .nds-doc-grid{background-position:12px 12px}' \
              '.nds-builder-options>.nds-divider:first-child{margin-block-start:0}' \
              '.nds-builder-options{margin-block-end:var(--spacing-4xl)}' \
              '.nds-card.nds-doc-frame{--card-radius:var(--radius-md);min-height:200px;display:flex;justify-content:center;align-items:center}' \
              '.nds-card.nds-doc-preview{padding-block:56px;--card-gap:0}' \
              '.nds-doc-preview[data-preview-page]:not([data-screen]){justify-content:flex-start;align-items:flex-start}' \
              '.nds-doc-preview[data-preview-start]{align-items:flex-start}' \
              '.nds-doc-oncolor{--card-bg:var(--background-primary-strong)}' \
              '.nds-divider.nds-doc-divider{margin-block-start:0;--divider-line-start:24px}' \
              '.nds-doc-view{position:absolute;inset-block-start:12px;inset-inline-end:12px;display:flex;gap:var(--spacing-md)}' \
              '.nds-doc-preview>[data-demo-slot]:not(.nds-flex){display:contents}' \
              '[data-demo-slot]{align-items:center}' \
              '.nds-doc-preview .nds-form-actions+.nds-alert{margin-block-start:var(--spacing-2xl)}' \
              '.nds-doc-preview .nds-full-width{width:auto!important;margin-inline:calc(var(--_wrapper-padding,0px)*-1)}' \
              '.nds-doc-options{--panel-height:30svh}.nds-doc-options .nds-scroll-more{--scroll-fade:var(--spacing-4xl)}' \
              '@media (width < 600px){.nds-doc-options{--panel-height:35svh}}' \
              '.nds-doc-preview[data-screen]>:not(.nds-doc-view,.nds-doc-device){display:none!important}'               '.nds-doc-device{position:relative;flex:none;background:var(--background-surface-sunken);box-shadow:0 0 0 1px var(--border-neutral-secondary)}' '.nds-doc-device .nds-doc-screen{position:absolute;max-width:none;margin:0;border:0;display:block;color-scheme:normal;background:var(--card-bg,var(--background-card))}'               ':root[data-theme~="dark"] [data-preview-dark]{display:none}' ':root[data-theme~="dark"] [data-preview-dark]+.nds-btn{border-start-start-radius:var(--btn-group-radius);border-end-start-radius:var(--btn-group-radius)}' # a dark site has nothing to toggle to; display:none still counts as the group's first child

  PLAIN_CODE_RE = %r{<code class="language-plaintext highlighter-rouge">(.*?)</code>}m
  TABLE_LANG = { 'Method' => 'js', 'Option' => 'js', 'Event' => 'js', 'Action key' => 'js', 'Property' => 'css' }.freeze

  # The words a reader sees, in the page's language (_data/ar/options.yml, or `options:` in the page's front matter).
  # Only what shows is translated: a chip's data-builder-option keeps the English table text, which nds-docs.js reads.
  def self.t(word)
    # kramdown curls the quotes of a table cell; the word list is typed with straight ones.
    @words.fetch(word.to_s.tr('’‘“”', %q(''""))) do
      @untranslated << word.to_s unless word.to_s.match?(/\A[A-Z0-9 .]{0,4}\z/)
      word
    end
  end

  # "A, B or C"
  def self.list(names, comma: true)
    return names.join(" #{t('or')} ") if names.size < 2 || !comma

    "#{names[0..-2].join("#{t(',')} ")} #{t('or')} #{names[-1]}"
  end

  # ponytail: a guess from the code's shape; a code that reads as neither takes its table's
  # language, else HTML. Upgrade to an explicit `{: .lang-x}` if a page needs one.
  def self.code_lang(code, kind = nil)
    c = CGI.unescapeHTML(code)
    return 'html' if c.match?(/\A(<|\.|\[|data-|aria-|nds-|canon )|\A[\w-]+="/)
    return 'css' if c.match?(/\A(--|(var|calc|color-mix|min|max)\()|\A-?[\d.]+(px|ms|s|%|rem|em)\z|\d(px|ms)\b/)
    return 'js' if c.match?(/\A(NDS\.|nds:|javascript:)|\A[a-z]\w*\(.*\)|\A\w+: |\A'.*'\z|\A\{.*\}\z/)

    kind || 'html'
  end

  # The group whose rows swap the whole markup. A reference page (grid) names it Example; the token catalog, Pack.
  def self.structure?(group) = %w[Structure Example Pack].include?(group)

  def self.attr(attrs, name)
    m = attrs.match(/(?:\A|\s)#{Regexp.escape(name)}(?:="([^"]*)")?(?=\s|\z)/)
    m && (m[1] || '')
  end

  def self.dedent(src)
    lines = src.sub(/\A\s*\n/, '').rstrip.split("\n", -1)
    n = lines.reject { |l| l.strip.empty? }.map { |l| l[/\A[ \t]*/].size }.min || 0
    lines.map { |l| l[n..] || '' }.join("\n")
  end

  # kramdown keeps the backslash of a cell's `\|` inside a code span
  def self.text(cell) = CGI.unescapeHTML(cell.gsub(/<[^>]+>/, '')).gsub('\|', '|').strip

  # Rows sharing Group + Option are one choice with several ops.
  def self.rows(html, id)
    table = html[%r{<table id="#{Regexp.escape(id)}"[^>]*>.*?<tbody>(.*?)</tbody>}m, 1]
    return [] unless table

    choices = {}
    table.scan(%r{<tr>(.*?)</tr>}m).each do |(tr)|
      group, option, markup, target = tr.scan(%r{<td[^>]*>(.*?)</td>}m).flatten.map { |c| text(c) }
      c = (choices["#{group}|#{option}"] ||= { group: group, option: option })
      # `(not: home)`: off on the structures marked `(id: home)`, for a shape with no class of its own to exclude.
      c[:not] ||= option[/\(not:\s*([^)]*)\)/, 1]&.split(/[\s,]+/)
      target = target.to_s.sub(/\s*\((start|end|after)\)\z/, '')
      # `canon #id` swaps the markup in the Structure (or Example) group; anywhere else it inserts a part block.
      if markup =~ /\Acanon #([\w-]+)\z/
        structure?(group) ? c[:structure] = Regexp.last_match(1) : (c[:inserts] ||= []) << Regexp.last_match(1)
      end
      c[:live] ||= markup != '—'
      (c[:adds] ||= []) << markup if markup =~ /\A(\.[\w-]+|\[[\w-]+(~?="[^"]*"|='[^']*')?\])\z/
      # A `create()` option this choice sets, for a `create({ k: v })` target that needs it.
      (c[:sets] ||= []) << markup.gsub(/\s+/, '') if target.start_with?('create(') && markup.include?(':')
      # A `—` row with a target (a default that fits only some structures) is checked too.
      (c[:targets] ||= []) << target if (markup != '—' || !['—', ''].include?(target)) && !c[:structure]
    end
    choices.values
  end

  # ponytail: `tag.a.b[x]:not(.c):not([y])` needs both classes and x, and neither c nor y, on one
  # element of that tag (and that `#id`, when named); x counts by name only, y by its `="v"` or `~="v"` too, a descendant part as present.
  # `:not(.anc .x)` skips an element inside `.anc`.
  # `:has(> tag)` needs that tag anywhere in the markup, `:has(.cls)` an element with that class.
  # `:not(:has(a, b))` fails on any of them in the markup; `.anc.b > .x` checks x, with every class of the ancestor (outside `:not()`) somewhere in the markup.
  # Upgrade to a real parser if a table needs x's value or a true ancestor check.
  def self.matches?(src, sel, js = nil)
    return true if sel == '—'
    # A `create()` row changes the JS form; `create({ k: v })` only one with that option,
    # `create():not({ k: v })` any but one with it.
    if sel.start_with?('create(')
      cond = sel[/\Acreate\(\{\s*(.+?)\s*\}\)\z/, 1]
      unless_cond = sel[/:not\(\{\s*(.+?)\s*\}\)\z/, 1]
      return !js.nil? && (cond.nil? || js.include?(cond)) && !(unless_cond && js.include?(unless_cond))
    end

    tag = sel[/\A([a-z][\w-]*)\./, 1]
    excluded = sel.scan(/:not\(\.([\w-]+)\)/).flatten
    no_attrs = sel.scan(/:not\(\[([\w-]+)(?:(~?=)"([^"]*)")?/)
    present = ->(p) { p.start_with?('.') ? src.scan(/\sclass="([^"]*)"/).flatten.any? { |v| v.split.include?(p[1..]) } : src.include?("<#{p}") }
    sel.scan(/:not\(:has\(([^)]*)\)\)/).flatten.each do |list|
      return false if list.split(',').map { |p| p.strip.sub(/\A>\s*/, '') }.any?(&present)
    end
    sel = sel.gsub(/:not\(:has\([^)]*\)\)/, '').strip
    depth = 0
    cut = sel.each_char.with_index.select { |ch, _| depth += { '(' => 1, ')' => -1, '[' => 1, ']' => -1 }.fetch(ch, 0); depth.zero? && ' >+~'.include?(ch) }.last&.last
    if cut
      return false unless sel[0...cut].gsub(/:not\([^)]*\)/, '').scan(/\.([\w-]+)/).flatten.all? { |c| present[".#{c}"] }
      sel = sel[(cut + 1)..].strip
    end
    has_tags = sel.scan(/:has\(>?\s*([a-z][\w-]*)\)/).flatten
    return false unless has_tags.all? { |t| src.include?("<#{t}") }
    has_classes = sel.scan(/:has\(>?\s*\.([\w-]+)\)/).flatten
    return false unless has_classes.all? { |c| src.scan(/\sclass="([^"]*)"/).flatten.any? { |v| v.split.include?(c) } }
    has_attrs = sel.scan(/:has\(>?\s*\[([\w-]+)(?:="([^"]*)")?\]\)/)
    return false unless has_attrs.all? { |n, v| src.match?(v ? /\s#{n}="#{Regexp.escape(v)}"/ : /\s#{n}[\s=>]/) }
    own = sel.gsub(/:(?:not|has)\([^)]*\)/, '')
    classes = own.gsub(/\[[^\]]*\]/, '').scan(/\.([\w-]+)/).flatten
    attrs = own.scan(/\[([\w-]+)/).flatten
    id = own.gsub(/\[[^\]]*\]/, '')[/#([\w-]+)/, 1]
    return true if classes.empty? && attrs.empty? && id.nil?

    # `:not(.anc .x)` leaves out an element inside `.anc`: the open elements' classes are tracked.
    outside = sel.scan(/:not\(\.([\w-]+)\s[^)]*\)/).flatten
    open = []
    src.scan(%r{<(/?)([a-z][\w-]*)([^>]*)>}).any? do |close, t, a|
      (open.pop; next false) if close == '/'
      cls = (a[/\sclass="([^"]*)"/, 1] || '').split
      vals = a.scan(/\s([\w-]+)(?:="([^"]*)")?/).to_h
      no = no_attrs.any? { |n, op, v| vals.key?(n) && (op.nil? || (op == '=' ? vals[n] == v : vals[n].to_s.split.include?(v))) }
      hit = (tag.nil? || t == tag) && (id.nil? || vals['id'] == id) && (classes - cls).empty? && (excluded & cls).empty? &&
            (attrs - vals.keys).empty? && !no && (outside & open.flatten).empty?
      open.push(cls) unless %w[br hr img input meta link].include?(t) || a.end_with?('/')
      hit
    end
  end

  # A choice is enabled only when the element it changes is in the current markup ("Row" needs a group).
  def self.applies?(choice, src, js = nil)
    choice[:structure] || !choice[:targets] || gating(choice[:targets]).any? { |t| matches?(src, t, js) }
  end

  # A structure that only sets `create()` options (Line, Cycle) meets `create()`, `create({ its option })`
  # and `create():not({ another })`.
  def self.sets?(sets, t)
    return false unless t.start_with?('create(')

    cond, neg = [/\Acreate\(\{\s*(.+?)\s*\}\)\z/, /:not\(\{\s*(.+?)\s*\}\)\z/].map { |re| t[re, 1]&.gsub(/\s+/, '') }
    (cond.nil? || sets.include?(cond)) && !(neg && sets.include?(neg))
  end

  # Like nds-docs.js: a descendant target never gates when the choice has a one-element target.
  def self.gating(targets)
    own = targets.reject { |t| t.gsub(/\([^)]*\)|\[[^\]]*\]/, '') =~ /[\s>+~]/ }
    own.empty? ? targets : own
  end

  # "Needs Actions": the choices whose structure or part canon holds the element a choice changes.
  # The default structure's canon is the base markup.
  def self.needs(choice, rows, canons, base, js = nil)
    # A structure chip is never off, so it never needs a reason.
    return '' if !choice[:targets] || structure?(choice[:group])

    gated = choice.merge(targets: gating(choice[:targets]))

    providers = rows.reject { |r| r.equal?(choice) || (structure?(r[:group]) && choice[:not]&.include?(r[:option][/\(id:\s*([\w-]+)\)/, 1])) }.select do |r|
      # A JS part is a run of options inside a call, not a call, so it never provides a create() target.
      own = [r[:structure], *r[:inserts]].compact.map { |cid| canons[cid] }
      own.reject! { |lang, _| lang == 'js' } unless r[:structure]
      own << ['html', base] if structure?(r[:group]) && !r[:structure]
      # The default structure is the base call too (Bar on the chart page).
      own << ['js', js] if structure?(r[:group]) && !r[:live] && js
      own.any? do |lang, text|
        gated[:targets].any? { |t| t != '—' && (lang == 'js' ? matches?('', t, text) : matches?(text, t)) }
      end || adds?(r, gated) ||
        (structure?(r[:group]) && r[:sets] && gated[:targets].any? { |t| sets?(r[:sets], t) }) ||
        # Any value meets a bare `[attr]`; a sibling or a chip that is off itself is no way in.
        (adds?(r, gated, bare: true) && r[:group] != choice[:group] && applies?(r, base))
    end
    # Every structure holds it: the control can never be disabled, so it needs no hint.
    structures = rows.select { |r| structure?(r[:group]) }
    return '' if structures.any? && (structures - providers).empty?

    sizes = rows.group_by { |r| r[:group] }.transform_values(&:size)
    names = lambda do |choices|
      choices.group_by { |r| r[:group] }.map do |group, rs|
        opts = rs.map { |r| t(label(r[:option])) }
        # A bare Arabic name runs into the sentence around it, so it gets quotes.
        sizes[group] == 1 ? (@words.empty? ? opts.first : "«#{opts.first}»") : "#{t(group.sub(' (any)', ''))}: #{list(opts)}"
      end
    end
    # `(not: x)` is all that keeps it off: name the shorter list, the structures it is on or off.
    banned = structures.select { |r| choice[:not]&.include?(r[:option][/\(id:\s*([\w-]+)\)/, 1]) }
    if banned.any? && (structures - banned - providers).empty?
      allowed = structures - banned
      return allowed.size <= banned.size ? "#{t('Needs')} #{list(names[allowed], comma: false)}" : "#{t('Not on')} #{list(names[banned], comma: false)}"
    end

    # Most structures hold it: name the few that do not ("Not on Structure: Link card").
    missing = structures - providers
    return "#{t('Not on')} #{list(names[missing], comma: false)}" if providers.all? { |r| structure?(r[:group]) } && missing.size < providers.size

    needed = names[providers]
    return "#{t('Needs')} #{list(needed, comma: false)}" unless needed.empty?

    # Options a target's `:not()` names turn this one off ("Range" is not with Format: Month).
    blockers = rows.reject { |r| r.equal?(choice) }.select { |r| adds?(r, gated, negated: true) }
    blockers.empty? ? '' : "#{t('Not with')} #{list(names[blockers], comma: false)}"
  end

  # An option that adds the class or attribute a choice's target asks for ("Stroke" needs Card),
  # or with `negated`, one its `:not()` excludes. A bare `[attr]` there excludes any value,
  # and with `bare`, takes any value.
  def self.adds?(r, choice, negated: false, bare: false)
    (r[:adds] || []).any? do |m|
      choice[:targets].any? do |t|
        part = negated ? t.scan(/:not\((.*?)\)(?=:|\s|\z)/).flatten.join(' ') : t.gsub(/:(?:not|has)\([^)]*\)/, '')
        if m.start_with?('.')
          compound = part.split(/[\s>+~]+/).find { |c| c.scan(/\.([\w-]+)/).flatten.include?(m[1..]) }
          next false unless compound
          next true if negated || bare || !r[:targets]
          # The class must land on the element the target names: `.nds-card` on a step's content gives no `.nds-stepper.nds-card`.
          rest = compound.scan(/\.([\w-]+)/).flatten - [m[1..]]
          next r[:targets].any? { |rt| rt == '—' || (rest - rt.gsub(/:(?:not|has)\([^)]*\)/, '').split(/[\s>+~]+/).last.to_s.scan(/\.([\w-]+)/).flatten).empty? }
        end

        part.include?(m) || ((negated || bare) && part.include?("[#{m[/\[([\w-]+)/, 1]}]"))
      end
    end
  end

  # HTML and JS forms of one builder: the canonical tabbed code block (components/code.md).
  # data-tab-label renames a tab, and the twin's data-lang sets its code language (the head's script tag is HTML).
  def self.untranslated = @untranslated.uniq

  def self.code_tabs(id, html_src, js_src, names = [], js_lang = 'js')
    tabs = [['html', names[0] || 'HTML', html_src, 'html'], ['js', names[1] || 'JS', js_src, js_lang]]
    list = tabs.each_with_index.map do |(key, name, _), i|
      %(<button class="nds-btn nds-subtle nds-tab" type="button" role="tab" aria-selected="#{i.zero?}" aria-controls="#{id}-panel-#{key}" id="#{id}-tab-#{key}"><span class="nds-label">#{name}</span></button>)
    end
    panels = tabs.each_with_index.map do |(key, _, src, lang), i|
      %(<div class="nds-tab-panel" role="tabpanel" id="#{id}-panel-#{key}" aria-labelledby="#{id}-tab-#{key}"#{' hidden' unless i.zero?}><div class="nds-code-action"><button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="#{t('Copy code example')}"><i class="nds-icon nds-hgi-copy-01"></i></button></div><code class="lang-#{lang} code">
#{CGI.escapeHTML(src)}
</code></div>)
    end
    %(<div class="nds-tabs nds-code nds-divided"><div class="nds-tab-list-container nds-scroll-more"><nav class="nds-tab-list nds-scroll-more-content" role="tablist" aria-label="#{t('Code language')}">#{list.join}</nav><button class="nds-btn nds-subtle nds-tab nds-show-more" type="button" aria-label="#{t('Show more')}"><i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i></button></div><div class="nds-tab-content">#{panels.join}</div></div>)
  end

  def self.code_block(lang, src)
    <<~HTML.chomp
      <div class="nds-code nds-expandable"><div class="nds-code-action"><button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="#{t('Copy code example')}"><i class="nds-icon nds-hgi-copy-01"></i></button></div><div class="nds-expandable-content"><code class="lang-#{lang} code">
      #{CGI.escapeHTML(src)}
      </code></div></div>
    HTML
  end

  # data-harness="form": the preview sits in a real NDS form with a Validate button, so a field's
  # validation can be tried. Preview only: the code block never shows the form.
  # The buttons show only while the field has a rule that can fail (nds-docs.js re-checks on
  # each choice), so they never sit there with nothing to test.
  RULE_RE = /\s(data-required|data-strict|data-min-checked|data-max-checked|required|pattern|minlength|min|max)[\s=>]|\stype="(email|url)"|nds-required|nds-date-input|nds-time-input|\sdata-format=/

  # The demo sits in a slot, so a re-render keeps the card's view toggles.
  # data-preview="run": the component leaves the card (a FAB docks at the screen edge), so the card
  # holds Run (or `data-run-label`) and Clear, as a toast's does. Runs mount in the held box (nds-docs.js).
  # `data-demo-width` on the canon fixes the slot's width, for a field that would stretch or shrink to its content.
  # A Structure canon's own `data-demo-width` wins while it is chosen (nds-docs.js render()).
  # `data-demo-size` sets the slot's font-size, for parts that size in em (icons).
  def self.harness(src, kind, run = nil, width = nil, size = nil)
    return %(<div class="nds-flex" data-demo-run><button type="button" class="nds-btn nds-primary nds-md" data-run><span class="nds-label">#{run}</span></button><button type="button" class="nds-btn nds-subtle nds-md" data-run-clear><span class="nds-label">#{t('Clear')}</span></button></div><div data-demo-held></div>) if run
    style = [("width:#{width};max-width:100%" if width), ("font-size:#{size}" if size)].compact.join(';')
    slot = %(<div data-demo-slot#{' class="nds-flex nds-col"' if width}#{%( style="#{style}") unless style.empty?}>)
    # data-harness="stepper": Back and Next under the preview move the canon's root id. Preview only.
    # nds-docs.js hides them while the stepper is static, which has no step to move.
    if kind == 'stepper'
      ctl = ->(act, cls, label) { %(<button type="button" class="nds-btn #{cls} nds-md" data-stepper-control="#{act}" data-stepper-target="#{src[/\sid="([^"]+)"/, 1]}"><span class="nds-label">#{label}</span></button>) }
      return %(#{slot}\n#{src}\n</div><div class="nds-form-actions" data-demo-steps>#{ctl['previous', 'nds-secondary-outline', t('Back')]}#{ctl['next', 'nds-primary', t('Next')]}</div>)
    end
    # data-harness="counter": Replay under the preview counts again, for a reader who scrolled past the first count.
    # nds-docs.js shows it while the preview holds a counter.
    if kind == 'counter'
      return %(#{slot}\n#{src}\n</div><div class="nds-form-actions" data-demo-replay#{' hidden' unless src.include?('data-counter')}><button type="button" class="nds-btn nds-secondary-outline nds-md"><span class="nds-label">#{t('Replay')}</span></button></div>)
    end
    return %(#{slot}\n#{src}\n</div>) unless kind == 'form'

    %(<form class="nds-form" data-ajax>#{slot}\n#{src}\n</div><div class="nds-form-actions" data-demo-actions#{' hidden' unless src.match?(RULE_RE)}><button type="submit" class="nds-btn nds-primary nds-md"><span class="nds-label">#{t('Validate')}</span></button><button type="reset" class="nds-btn nds-subtle nds-md"><span class="nds-label">#{t('Reset')}</span></button></div></form>)
  end

  # data-preview="panel": the markup needs a page around it (a TOC over a long article), so the card
  # holds Preview (or `data-run-label`), which opens a tall, resizable bottom panel; nds-docs.js mounts
  # the code shown in its body. The body zeroes the nav height, so sticky parts pin to its top. `data-preview-flush` gives the body
  # nds-flush, for markup that brings its own padding (a section).
  def self.stage(id, label, flush)
    btn = ->(attr, label, icon) { %(<button type="button" class="nds-btn nds-subtle nds-md nds-icon-only" #{attr} aria-label="#{label}"><i class="nds-icon nds-hgi-#{icon}" aria-hidden="true"></i></button>) }
    action = btn['data-panel-resize="shrink"', t('Make preview smaller'), 'minus-sign'] + btn['data-panel-resize="grow"', t('Make preview larger'), 'plus-sign'] + btn['data-panel-close', t('Close preview'), 'cancel-01']
    panel = %(<dialog id="#{id}-stage" class="nds-panel" data-panel-side="bottom" data-panel-modal style="--panel-height: 80svh" aria-label="#{t('Preview')}"><div class="nds-panel-header"><span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-eye" aria-hidden="true"></i></span><div class="nds-panel-text"><span class="nds-panel-title">#{t('Preview')}</span></div><div class="nds-panel-action"><div class="nds-btn-group nds-seamless">#{action}</div></div></div><div class="nds-panel-body#{' nds-flush' if flush}" data-demo-stage style="--nds-nav-height: 0px"></div></dialog>)
    [%(<button type="button" class="nds-btn nds-primary nds-lg" data-panel-toggle="#{id}-stage"><span class="nds-label">#{label}</span></button>), panel]
  end

  # Option markers: `(default)` pre-selects; `(demo: + x)` also turns on the row marked `(id: x)`
  # (demo aid only); `(hint: text)` is a short description shown under the option in the sheet.
  def self.label(option) = option.gsub(/\s*\((default|limit:[^)]*|demo:\s*\+[^)]*|hint:[^)]*|id:[^)]*|not:[^)]*)\)/, '')
  def self.hint(option) = option[/\(hint:\s*([^)]*)\)/, 1]

  # Every preview card carries its own Dark mode, On color and Grid lines toggles, in its top corner, and
  # Desktop, Tablet and Phone: nds-docs.js shows the preview in a device screen that size, so a breakpoint
  # class (`nds-vertical-sm`) shows on a desktop too. A Run card's screen runs Run and Clear in the frame (nds-docs.js).
  def self.view(screens = false)
    # A toggle shows its name in a tooltip after 500ms, and the selected look while on.
    btn = lambda do |attr, label, icon, on|
      %(<button type="button" class="nds-btn nds-secondary-outline nds-icon-only nds-md nds-tooltip" #{attr} aria-pressed="#{on}"#{' data-state="selected"' if on} aria-label="#{label}" data-tooltip-message="#{label}" data-tooltip-hover="500"><i class="#{icon}" aria-hidden="true"></i></button>)
    end
    view = btn['data-preview-dark', t('Dark mode'), 'nds-icon nds-hgi-moon-02', false] + btn['data-preview-oncolor', t('On color'), 'hgi hgi-stroke hgi-paint-board', false] + btn['data-preview-grid', t('Grid lines'), 'hgi hgi-stroke hgi-grid-off', true]
    sizes = [['', 'Desktop', 'computer'], ['768x720', 'Tablet', 'tablet-01'], ['390x720', 'Phone', 'smart-phone-01']].map { |w, label, icon| btn[%(data-preview-screen="#{w}"), t(label), "hgi hgi-stroke hgi-#{icon}", w.empty?] }.join
    %(<div class="nds-doc-view">#{%(<div class="nds-btn-group">#{sizes}</div>) if screens}<div class="nds-btn-group">#{view}</div></div>)
  end

  # The Options button floats beside the section title (layout/section.md), icon only on a phone
  # (its label's data-hidden="sm sr"), with Reset beside it, one button group on the action itself.
  def self.actions(id, panel)
    reset = %(<button type="button" class="nds-btn nds-secondary-outline nds-icon-only nds-md" data-builder-reset aria-label="#{t('Reset')}"><i class="nds-icon nds-hgi-refresh" aria-hidden="true"></i></button>)
    toggle = panel ? %(data-panel-toggle="#{id}-options") : %(data-builder-toggle aria-controls="#{id}-options" aria-expanded="false")
    options = %(<button type="button" class="nds-btn nds-neutral nds-md" #{toggle}><i class="hgi hgi-stroke hgi-filter-horizontal" aria-hidden="true"></i><span class="nds-label" data-hidden="sm sr">#{t('Options')}</span></button>)
    %(<div class="nds-section-action nds-btn-group nds-horizontal" data-builder-for="#{id}">#{options}#{reset}</div>)
  end

  # The options: one labeled row of chips per group, single options last under "More". Up to 3
  # rows sit inline above the preview; more open in a bottom panel, so the preview stays in view
  # while the rows scroll. `data-options="inline|panel"` on the canon picks one (a panel demo
  # needs inline: its own panel would close the options panel).
  # A group whose default is "None" gets no None chip: tapping the chosen chip again turns it off.
  # A combo row ("Tags + Rating") gets no chip either: it is the markup used when those chips are
  # both on. A chip that does not apply is disabled, and its tooltip says why; a hint shows
  # on hover. `data-sheet="top"` (a shell page) opens a top panel instead.
  # Returns [html, panel?].
  def self.options(id, rows, src, js, canons, mode, side)
    groups = rows.group_by { |r| r[:group] }.select { |_, list| list.any? { |r| r[:live] } }
    # `Group (any)`: each chip turns on and off by itself, so parts that stack need no combo rows.
    # Rows keep the table's order; one-row groups gather in More at the end.
    single = groups.select { |g, list| list.size == 1 && !g.end_with?(' (any)') }
    esc = ->(t) { CGI.escapeHTML(t.to_s) }
    # Primary chips pick one of a set that always has a value; neutral chips can be turned off.
    # One hover tooltip per chip: its hint while on, its reason while off; nds-docs.js swaps the text.
    # aria-disabled, not disabled: a disabled button gets no hover, focus or tap.
    chip = lambda do |group, r, sel, tone = 'neutral'|
      tip = hint(r[:option]).to_s
      tip = t(tip) unless tip.empty?
      need = needs(r, rows, canons, src, js)
      # `(limit: 2 widgets)`: once that many chips sharing it start on, the others start off.
      lim = r[:option][/\(limit:\s*([^)]+)\)/, 1]
      # A limit of 1 makes the chips exclusive. Within one row they swap (nds-docs.js), so only
      # another row's chips block it: name them, like any blocker.
      rival = ->(x) { x[:option].include?("(limit: #{lim})") && (lim.to_i > 1 || x[:group] != r[:group]) }
      if lim
        others = rows.select { |x| [x[:group], x[:option]] != [r[:group], r[:option]] && rival[x] }.uniq { |x| [x[:group], x[:option]] }
        others = others.group_by { |x| x[:group] }.map do |group, xs|
          names = xs.map { |x| t(label(x[:option])) }
          next names.first if rows.count { |y| y[:group] == group } == 1
          "#{t(group.delete_suffix(' (any)'))}: #{list(names)}"
        end
        limit = lim.to_i == 1 ? ("#{t('Not with')} #{list(others, comma: false)}" unless others.empty?) : t("Up to #{lim}")
        need = need.empty? ? limit : "#{need}. #{limit}" if limit
      end
      full = lim && !sel && rows.count { |x| rival[x] && x[:option].include?('(default)') } >= lim.to_i
      # In one `(any)` row, chips that rule each other out by `:not(.x)` swap (nds-docs.js): one held off only by its default rival starts on.
      swaps = group.end_with?(' (any)') && rows.any? do |x|
        x[:group] == r[:group] && x[:option].include?('(default)') && (x[:adds] || []).any? { |a| a.start_with?('.') && (r[:targets] || []).any? { |t| t =~ /:not\([^)]*#{Regexp.escape(a)}\b/ } }
      end && applies?(r.merge(targets: r[:targets].map { |t| t.gsub(/:not\([^)]*\)/, '') }), src, js)
      off = !(applies?(r, src, js) || swaps) || full
      state = [('selected' if sel), ('disabled' if off)].compact.join(' ')
      msg = off && !need.empty? ? need : (tip.empty? ? need : tip)
      tooltip = msg.empty? ? '' : %( data-tooltip-hover="#{off ? 0 : 500}" data-tooltip-message="#{esc[msg]}"#{%( data-hint="#{esc[tip]}") unless tip.empty?}#{%( data-reason="#{esc[need]}") unless need.empty?})
      %(<button type="button" class="nds-chip nds-#{tone} nds-rounded#{' nds-tooltip' unless msg.empty?}" aria-pressed="#{sel}"#{%( data-state="#{state}") unless state.empty?}#{' aria-disabled="true"' if off}#{tooltip} data-builder-option="#{esc["#{group}|#{r[:option]}"]}"><span class="nds-label">#{esc[t(label(r[:option]))]}</span></button>)
    end
    row = lambda do |name, chips|
      %(<div class="nds-divider nds-4xl" data-builder-group="#{esc[name]}">#{esc[t(name)]}</div><div class="nds-chips">#{chips.join}</div>)
    end
    body = (groups.to_a - single.to_a).map do |group, list|
      next row[group.delete_suffix(' (any)'), list.map { |r| chip[group, r, r[:option].include?('(default)')] }] if group.end_with?(' (any)')
      default = list.find { |r| r[:option].include?('(default)') }
      none = default && label(default[:option]) == 'None'
      chips = list.reject { |r| (none && r.equal?(default)) || label(r[:option]).include?(' + ') }
      # Primary marks the main choice, the structure; every other option is neutral.
      tone = structure?(group) ? 'primary' : 'neutral'
      row[group, chips.map { |r| chip[group, r, !none && r.equal?(default), tone] }]
    end
    body << row['More', single.map { |group, (r)| chip[group, r, r[:option].include?('(default)')] }] if single.any?
    panel = side || (mode ? mode == 'panel' : body.size > 3)
    return [%(<div id="#{id}-options" class="nds-builder-options" role="group" aria-label="#{t('Options')}" hidden>#{body.join}</div>\n), false] unless panel

    # No backdrop, so the preview stays live above it.
    [%(<dialog id="#{id}-options" class="nds-panel nds-doc-options" data-panel-side="#{side || 'bottom'}" data-panel-static aria-label="#{t('Options')}"><div class="nds-panel-header"><span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-filter-horizontal" aria-hidden="true"></i></span><div class="nds-panel-text"><span class="nds-panel-title">#{t('Options')}</span></div><div class="nds-panel-action"><div class="nds-btn-group nds-seamless"><button class="nds-btn nds-subtle nds-md nds-icon-only" type="button" data-panel-resize="shrink" aria-label="#{t('Make options smaller')}"><i class="nds-icon nds-hgi-minus-sign" aria-hidden="true"></i></button><button class="nds-btn nds-subtle nds-md nds-icon-only" type="button" data-panel-resize="grow" aria-label="#{t('Make options larger')}"><i class="nds-icon nds-hgi-plus-sign" aria-hidden="true"></i></button><button class="nds-btn nds-subtle nds-md nds-icon-only" type="button" data-panel-close aria-label="#{t('Close options')}"><i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i></button></div></div></div><div class="nds-panel-body nds-scroll-more"><div class="nds-scroll-more-content">#{body.join}</div><button type="button" class="nds-btn nds-subtle nds-md nds-show-more"><span class="nds-label">#{t('Show more')}</span><i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i></button></div></dialog>\n), true]
  end

  # words: { English => this page's language }. Returns the page; `untranslated` then holds what had no word.
  def self.stamp(html, words = {})
    @words = words
    @untranslated = []
    builder_only = {}
    canons = {}
    html.scan(CANON_RE) do |attrs, body|
      canons[attr(attrs, 'id')] = [attr(attrs, 'data-lang') || 'html', attrs.include?('data-escaped') ? CGI.unescapeHTML(dedent(body)) : dedent(body), attr(attrs, 'data-tab-label')]
      builder_only[attr(attrs, 'data-js')] = true if attr(attrs, 'data-js')
      table = attr(attrs, 'data-variants')
      rows(html, table).each { |r| [r[:structure], *r[:inserts]].compact.each { |id| builder_only[id] = true } } if table
    end

    # Shared doc-section knobs (DOC_STYLE). Written at build, not by JS, so the page paints in its
    # final layout. data-nds-doc keeps the audit's site-CSS checks off it.
    html = html.sub('</head>', "<style data-nds-doc>#{DOC_STYLE}</style>\n</head>")

    # Markdown backtick code gets the NDS inline-code look, in its own language. A JS or CSS
    # table (by its first header) sets the default for the codes in its name and value
    # columns; the last column is prose, so its codes go by their shape alone.
    tag = ->(src, kind = nil) { src.gsub(PLAIN_CODE_RE) { %(<code class="nds-inline-code lang-#{code_lang(Regexp.last_match(1), kind)}">#{Regexp.last_match(1)}</code>) } }
    html = html.gsub(%r{<table\b.*?</table>}m) do |table|
      kind = TABLE_LANG[text(table[%r{<th[^>]*>(.*?)</th>}m, 1].to_s)]
      cols = table.scan(/<th\b/).size
      table.gsub(%r{<tr>.*?</tr>}m) do |tr|
        i = -1
        tr.gsub(%r{<td\b.*?</td>}m) { |td| tag.call(td, (i += 1) < cols - 1 ? kind : nil) }
      end
    end
    html = tag.call(html)
    # Table code is nowrap (it never splits at a hyphen), so a multi-part value
    # (`.a ~ * .b`) would widen its column. It stays ONE <code> (one value to any
    # reader) and moves the nowrap onto each part, so it wraps only at the spaces.
    html = html.gsub(%r{<td>.*?</td>}m) do |td|
      td.gsub(%r{<code class="nds-inline-code lang-(\w+)">([^<]* [^<]*)</code>}) do
        lang = Regexp.last_match(1)
        parts = Regexp.last_match(2).split(' ').map { |part| %(<span style="white-space:nowrap">#{part}</span>) }
        %(<code class="nds-inline-code lang-#{lang}" style="white-space:normal">#{parts.join(' ')}</code>)
      end
    end

    # A prose column keeps a readable width on a phone; the table scrolls in its wrapper instead.
    html = html.gsub(%r{<th>(Effect|Controls|Holds|Detail|Use)</th>}, '<th style="min-width: 320px">\1</th>')

    builders = []
    html = html.gsub(CANON_RE) do |whole|
      attrs, body = Regexp.last_match(1), Regexp.last_match(2)
      id = attr(attrs, 'id')
      next whole unless attr(attrs, 'data-canon') && !builder_only[id]

      src = dedent(body)
      # data-escaped: code holding </script> arrives escaped by Liquid, since the first one would end the canon.
      src = CGI.unescapeHTML(src) if attrs.include?('data-escaped')
      lang = attr(attrs, 'data-lang') || 'html'
      out = +whole
      out << "\n"
      # data-js names the builder's JS form: the same component as one create() call.
      twin = canons[attr(attrs, 'data-js')]
      js = twin&.[](1)
      table = attr(attrs, 'data-variants')
      preview = lang == 'html' && attr(attrs, 'data-preview') != 'none'
      builder = lang == 'html' && table && preview
      if builder
        sheet, panel = options(id, rows(html, table), src, js, canons, attr(attrs, 'data-options'), attr(attrs, 'data-sheet'))
        builders << [id, panel]
        out << sheet
      end
      if preview
        out << %(<div class="nds-divider nds-xl nds-doc-divider">#{t('Preview')}</div>\n) if table
        demo = harness(src, attr(attrs, 'data-harness'), attr(attrs, 'data-preview') == 'run' && t(attr(attrs, 'data-run-label') || 'Run'), attr(attrs, 'data-demo-width'), attr(attrs, 'data-demo-size'))
        demo, stage_panel = stage(id, t(attr(attrs, 'data-run-label') || 'Preview'), attrs.include?('data-preview-flush')) if attr(attrs, 'data-preview') == 'panel'
        # data-preview="page": the code is a whole <body> (or a part of one), previewed as a page of its own in a frame (nds-docs.js).
        page = attr(attrs, 'data-preview') == 'page'
        demo = '' if page
        # A builder's card names its builder, so Dark reaches the code too.
        # data-preview-start: top-aligned, so markup that grows on open (an accordion) grows down, not both ways.
        card = %( nds-doc-preview" data-preview-of="#{id}"#{%( data-builder-card="#{id}") if builder}#{' data-preview-page' if page}#{' data-preview-start' if attrs.include?('data-preview-start')})
        # On-color markup sits on the deep primary surface; data-theme gives the grid and toggles their look on it.
        oncolor = !page && src.include?('nds-oncolor')
        out << %(<div class="nds-block nds-card nds-doc-frame nds-doc-grid#{' nds-doc-oncolor' if oncolor}#{card}#{' data-theme="dark"' if oncolor}>\n#{view(attr(attrs, 'data-screens') != 'none') unless stage_panel}#{demo}\n</div>\n)
        out << "#{stage_panel}\n" if stage_panel
      end
      # data-code="none": a behavior demo, shown with no code. A builder whose twin is CSS shows the twin
      # alone: the preview is a picture of the code (the token catalog).
      next out << code_block('css', js) if builder && twin&.first == 'css' && attr(attrs, 'data-code') != 'none'

      out << (js ? code_tabs(id, src, js, [attr(attrs, 'data-tab-label'), twin[2]], twin[0]) : code_block(lang, src)) unless attr(attrs, 'data-code') == 'none'
      out
    end

    # A float action is the head's first child.
    builders.each do |id, panel|
      head = html.rindex('<div class="nds-section-head">', html.index(%(<script type="text/html" id="#{id}")))
      html = html.insert(head + '<div class="nds-section-head">'.size, actions(id, panel)) if head
    end
    html
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |doc|
  next unless doc.output_ext == '.html' && doc.output&.include?('data-canon')

  arabic = doc.data['lang'] == 'ar'
  words = arabic ? (doc.site.data.dig('ar', 'options') || {}).merge(doc.data['options'] || {}).transform_keys(&:to_s) : {}
  doc.output = DocsCanon.stamp(doc.output, words)
  if arabic && DocsCanon.untranslated.any?
    Jekyll.logger.info 'Arabic docs:', "#{doc.relative_path} shows in English, not in _data/ar/options.yml: #{DocsCanon.untranslated.join(' · ')}"
  end
end
