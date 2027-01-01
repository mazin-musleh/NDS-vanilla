# frozen_string_literal: true

# Every page in ar/ gets the front matter in SHARED, and its links: write the English path, `../../components/modal` on
# a doc page or {{ 'components/modal' | relative_url }} anywhere, and it opens the Arabic page once there is one.
# An Arabic doc page (ar/components/foo.md) is written freely; the technical parts come from components/foo.md.
#   ## Title {#id}          starts a section, wrapped in the doc markup; the id matches the English one
#   {% en markup "Title" %} on a line of its own pulls that whole section from foo.md, in English, with an Arabic title
#   {% en #dm-actions %}    on a line of its own, inside a written section, pulls one demo by its id, with its options
# The words on a demo's options and buttons are in _data/ar/options.yml (docs_canon.rb); `options:` in the front matter wins.
#   - {menu-11} **Title:** text   in the features section, one card with that icon
# The version tags come from foo.md, and the side menu from sidemenu.yml, named and linked in Arabic.
# Front matter `read:` holds the English version each written section was checked against; the log gives the value to add.
# A page that cannot build is left out with an error in the log: one bad page never stops a deploy.
require 'digest'

class ArabicDocs < Jekyll::Generator
  priority :lowest
  # .github/live-site.py holds the same pull pattern.
  DOC = %r{\Aar/(?:foundations|components|ui-shell|layout|utilities|core)/(?!index\.md)[^/]+\.md\z}
  # A page's own front matter wins.
  SHARED = { 'lang' => 'ar', 'direction' => 'rtl', 'breadcrumb_root_url' => '/ar/', 'mainnav' => 'docs-ar', 'footer' => 'docs-ar',
             'siteTitle' => 'NDS Vanilla - قالب كود المنصات', 'brandSlogan' => 'قالب كود المنصات' }.freeze
  LINK = /(\{\{-?\s*)(["'])([^"'#?]*)([^"']*)\2(?=\s*\|\s*(?:relative|absolute)_url)/
  PULL = /^\{%-?\s*en\s+(#?[\w-]+)(?:\s+(["'])(.+?)\2)?\s*-?%\}[ \t]*$/
  HEAD = /^## (.+?) \{#([\w-]+)\}[ \t]*$/
  # A quoted attribute can hold a `>`.
  TAG = /<script type="text\/html"(?:[^>"]|"[^"]*")*>/
  CARD = /^- \{([\w-]+)\} \*\*(.+?):\*\* (.+)$/

  def generate(site)
    @pages = site.pages.to_h { |page| [page.path, page] }
    pages = @pages.select { |path, _| path.start_with?('ar/') && path.end_with?('.md') }
    return if pages.empty?

    pages.each_value { |page| page.data = SHARED.merge(page.data) }
    docs = pages.select { |path, _| path.match?(DOC) }
    # Built again after each failure: a link in one page must not point at another that is left out.
    built = {}
    until (failed = docs.reject { |path, page| built[path] = attempt(page, path) }).empty?
      failed.each do |path, page|
        site.pages.delete(page)
        [@pages, pages, docs, built].each { |list| list.delete(path) }
      end
    end
    built.each { |path, (data, content)| docs[path].data, docs[path].content = data, content }
    pages.each_value { |page| page.content = own_links(page.content) }
    # The Library and the site search name and link an entry that has an Arabic page (library-list.html, search-list.html).
    (site.data['ar'] ||= {})['twins'] = pages.select { |path, _| @pages.key?(path.delete_prefix('ar/')) }.to_h do |path, page|
      [@pages[path.delete_prefix('ar/')].url, { 'url' => page.url, 'title' => page.data['hero_title'] || page.data['title'],
                                                'description' => page.data['hero_description'], 'last_edit' => page.data['last_edit'] }]
    end
    arabic = site.data.dig('ar', 'catalog') || []
    # An entry for one section (form.html#textarea) opens that section on the Arabic page, under its own title.
    arabic.each do |row|
      url, hash = row['url'].split('#')
      twin = hash && site.data['ar']['twins'][url]
      site.data['ar']['twins'][row['url']] = twin.merge(row, 'url' => "#{twin['url']}##{hash}") if twin
    end
    # A search finds a page by its name in the other language too, and by its plural: "tabs" on the Arabic list, "modals".
    search = site.data['search'] ||= {}
    (site.data['catalog'] || []).each do |entry|
      url, title = entry.values_at('url', 'title')
      other = site.data['ar']['twins'].dig(url, 'title') || arabic.find { |row| row['url'] == url }&.fetch('title', nil)
      plural = title.match?(/s\z/i) ? nil : title.sub(/(?<=[^aeiou])y\z/, 'ie').sub(/(?<=x|ch|sh)\z/, 'e') + 's'
      search[url] = [title, search[url], other, plural].compact.uniq.join(' ')
    end
    missing = (site.data['catalog'] || []).map { |entry| entry['url'] } - arabic.map { |entry| entry['url'] }
    Jekyll.logger.warn 'Arabic docs:', "_data/ar/catalog.yml has no #{missing.join(', ')}" if missing.any?
    if (items = site.data.dig('sidemenu', 'sidemenu'))
      @labels = site.data.dig('ar', 'labels') || {}
      # A title still in English there is no better than the menu's own label.
      @titles = arabic.select { |entry| entry['title'].to_s.match?(/\p{Arabic}/) }.to_h { |entry| [entry['url'], entry['title']] }
      site.data['sidemenu']['sidemenu-ar'] = menu(items)
    end
  end

  private

  # [front matter, content], or nil with an error in the log.
  def attempt(page, path)
    trouble = problem(page, path) or return build(page, path)
    Jekyll.logger.error 'Arabic docs:', "#{path} is left out of the site: #{trouble}"
    nil
  rescue StandardError => e
    Jekyll.logger.error 'Arabic docs:', "#{path} is left out of the site: #{e.message}"
    nil
  end

  def problem(page, path)
    english = @pages[path.delete_prefix('ar/')] or return 'no English page'
    text = page.content.gsub("\r", '')
    has = sections(english)[1].keys + samples(english).keys.map { |id| "##{id}" }
    lost = text.scan(PULL).map(&:first).uniq - has
    return "the English page has no #{lost.join(', ')}. It has: #{has.join(', ')}" if lost.any?

    'an {% en %} tag is not on a line of its own, or is misspelled' if text.gsub(PULL, '').match?(/\{%-?\s*en\b/)
  end

  # [id prefix, { short name => source }]. A code sample can hold a whole <section>, so samples are blanked before the search.
  def sections(english)
    source = english.content.gsub("\r", '')
    blanked = source.gsub(/<script\b.*?<\/script>|^(```|~~~).*?^\1/m) { |sample| sample.tr('<', ' ') }
    found = []
    blanked.scan(%r{^<section id="([^"]+)"[^>]*>.*?^</section>}m) { found << [$1, source[$~.begin(0)...$~.end(0)]] }
    # Most prefixes are the file name; button uses btn-.
    prefix = found.map(&:first).find { |id| id.end_with?('-overview') }&.delete_suffix('overview') || "#{File.basename(english.path, '.md')}-"
    [prefix, found.to_h { |id, part| [id.delete_prefix(prefix), part] }]
  end

  def samples(english)
    english.content.gsub("\r", '').scan(%r{#{TAG}.*?</script>}m).to_h { |source| [source[/\sid="([^"]+)"/, 1], source] }
  end

  # A demo with what its builder reads: the canons its Variants rows swap in, its JS form,
  # a Liquid capture it prints, and the script right after it that runs it.
  def sample(id, english, all, pulled)
    return '' if pulled.include?(id) || !all[id]

    pulled << id
    source = english.content.gsub("\r", '')
    head = all[id][TAG]
    table = head[/data-variants="([^"]+)"/, 1]
    needs = [head[/data-js="([^"]+)"/, 1], *source[/(?:^\|.*\n)+(?=\{: ##{Regexp.escape(table.to_s)}\b)/].to_s.scan(/canon `?#([\w-]+)/).flatten].compact
    captures = source.scan(/^(\{%-?\s*capture (\w+).*?endcapture\s*-?%\})/m)
    printed = captures.select { |_, name| all[id].match?(/\{\{-?\s*#{name}\b/) }.map(&:first)
    script = source[%r{#{Regexp.escape(all[id])}\s*(<script(?: data-demo-script)?>.*?</script>)}m, 1].to_s
    [*printed, all[id], script, *needs.map { |need| sample(need, english, all, pulled) }].reject(&:empty?).join("\n\n")
  end

  def build(page, path)
    english = @pages[path.delete_prefix('ar/')]
    prefix, parts = sections(english)
    all = samples(english)
    pulled = []
    folder = File.dirname(english.path)
    data = { 'since' => english.data['since'], 'updated' => english.data['updated'], 'sidemenu' => 'sidemenu-ar' }.merge(page.data)
    used = []
    written = []
    place = ->(text) { text.gsub(PULL) { links(sample($1.delete_prefix('#'), english, all, pulled), folder) } }
    content = page.content.gsub("\r", '').split(/(?=^## .+\{#)|(?=^\{%-?\s*en\s+[\w])/).map do |chunk|
      if (pull = chunk.match(/\A#{PULL}/))
        used << pull[1]
        pulled.concat(samples_in(parts[pull[1]]))
        links(english_part(parts[pull[1]], pull[3]), folder) + place[pull.post_match]
      elsif (head = chunk.match(HEAD))
        used << head[2]
        written << head[2]
        stray = head[2] == 'features' && head.post_match.match?(CARD) ? head.post_match.lines.map(&:strip).reject { |line| line.empty? || line.match?(CARD) } : []
        Jekyll.logger.warn 'Arabic docs:', "#{path} 'features' does not show: #{stray.join(' · ')}. Each line is - {icon} **Title:** text" if stray.any?
        section("#{prefix}#{head[2]}", head[2], head[1], place[head.post_match], parts[head[2]], prose: !head.post_match.gsub(PULL, '').strip.empty?)
      else
        place[chunk]
      end
    end.join("\n")
    # The options of a demo pulled alone come from the hidden Variants section.
    if parts['variants'] && !used.include?('variants') && pulled.any? { |id| all[id].to_s[TAG].to_s.include?('data-variants=') }
      used << 'variants'
      content += "\n#{links(english_part(parts['variants'], nil), folder)}\n"
    end
    # An Arabic page is one folder deeper; the pulled parts are done already and stay as they are.
    content = content.gsub(%r{(\]\(|["'(]|,\s*)\.\./\.\./([^)"'#\s,]*)}) { twin($2) ? "#{$1}../#{$2}" : $& }
    report(path, parts, used, written, pulled, data)
    [data, content]
  end

  # An Arabic name for a group, a template or a page with an Arabic twin; the rest keep the English name.
  def menu(items)
    items.map do |item|
      path = item['href'] && "ar#{item['href'].sub(%r{/\z}, '/index').delete_suffix('.html')}.md"
      twin = @pages[path]
      label = @labels[item['label']] || (twin && twin.data['title']) || @titles[item['href']] || item['label']
      item = item.merge('label' => label)
      item = item.merge('href' => twin.url, 'url' => twin.url.delete_suffix('.html')) if twin
      item['children'] ? item.merge('children' => menu(item['children'])) : item
    end
  end

  def cards(body)
    items = body.scan(CARD).map do |icon, title, text|
      text = text.gsub(/`([^`]+)`/) { %(<code class="nds-inline-code lang-html">#{$1.gsub('<', '&lt;')}</code>) }
      %(<li class="nds-card"><div class="nds-card-header"><div class="nds-card-featured-icon"><span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-#{icon}" aria-hidden="true"></i></span></div></div><div class="nds-card-content"><div class="nds-card-text"><span class="nds-card-title">#{title}</span><p class="nds-card-description">#{text}</p></div></div></li>)
    end
    %(<ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">\n#{items.join("\n")}\n</ul>)
  end

  # A section of demos only takes no prose class: its list and paragraph gaps would move the parts of a preview.
  def section(id, name, title, body, english = nil, prose: true)
    body = cards(body) if name == 'features' && body.match?(CARD)
    look = english.to_s[/\A<section[^>]*\sclass="([^"]*)"/, 1] || "nds-content-section nds-doc-#{name}"
    %(<section id="#{id}" class="#{look}">\n  <div class="nds-section-wrapper">\n    <div class="nds-section-head">\n      <h2 class="nds-section-title">#{title}</h2>\n    </div>\n    <div class="nds-section-body#{' nds-prose' if prose}" markdown="1">\n\n#{body.strip}\n\n</div>\n  </div>\n</section>\n)
  end

  # A demo follows the page: it shows the component in RTL with its Arabic words, and NDS scripts read <html dir>.
  # `nds-doc-en` keeps the English sentences beside it left to right. Any other part is English to a screen reader and reads left to right; the Arabic title does not.
  # `ltr` beside dir: `@include ltr` styles follow <html dir> or that class.
  def english_part(source, title)
    if source[/\A<section[^>]*>/].include?('nds-demo-section')
      source = source.sub(' class="', ' class="nds-doc-en ')
    else
      source = source.sub('<section ', '<section lang="en" ')
                     .sub('<div class="nds-section-body', '<div dir="ltr" class="ltr nds-section-body')
    end
    title ? source.sub(%r{<h2 class="nds-section-title">.*?</h2>}) { %(<h2 class="nds-section-title" lang="ar">#{title}</h2>) } : source
  end

  # /ar/ is one folder deeper, so ../x becomes ../../x, in every attribute and in a srcset list. A page with an
  # Arabic twin stays under /ar/. A link to a page beside this one, [x](name), is written without ../.
  def links(source, folder)
    source.gsub(%r{(\]\(|["'(]|,\s*)\.\./([^)"'#\s,]*)}) do
      start, target = $1, $2
      "#{start}#{twin(target) ? '../' : '../../'}#{target}"
    end.gsub(/\]\(([a-z][\w-]*)(?=[#)])/) do
      twin("#{folder}/#{$1}") ? $& : "](../../#{folder}/#{$1}"
    end
  end

  def own_links(text)
    text.gsub(LINK) { (page = twin($3)) ? "#{$1}#{$2}#{page.url.delete_suffix('.html')}#{$4}#{$2}" : $& }
  end

  # The Arabic page of an English path, a folder's index too.
  def twin(target)
    path = target.delete_prefix('/').delete_suffix('/').delete_suffix('.html')
    @pages["ar/#{path}.md"] || @pages[path.empty? ? 'ar/index.md' : "ar/#{path}/index.md"]
  end

  def samples_in(part) = part.scan(TAG).map { |tag| tag[/\sid="([^"]+)"/, 1] }

  def report(path, parts, used, written, pulled, data)
    read = data['read'] || {}
    skip = Array(data['skip'])
    (read.keys - parts.keys).each do |name|
      Jekyll.logger.warn 'Arabic docs:', "#{path} '#{name}' is in read:, but the English page has no such section. Check the text, then take it out of read:"
    end
    parts.each do |name, source|
      # Pulled code is never old, so only the words count.
      now = Digest::SHA1.hexdigest(source.gsub(%r{<script\b.*?</script>}m, ''))[0, 6]
      missing = used.include?(name) ? samples_in(source) - pulled : []
      Jekyll.logger.warn 'Arabic docs:', "#{path} leaves out #{missing.map { |id| "##{id}" }.join(', ')} of '#{name}'" if missing.any? && !skip.include?(name)
      if !used.include?(name) && !skip.include?(name)
        Jekyll.logger.warn 'Arabic docs:', "#{path} leaves out '#{name}'. Add it, or list it in skip:"
      elsif written.include?(name) && !read.key?(name)
        Jekyll.logger.warn 'Arabic docs:', "#{path} '#{name}' is not in read:. Check it against the English, then add #{name}: \"#{now}\""
      elsif read.key?(name) && read[name].to_s != now
        Jekyll.logger.warn 'Arabic docs:', "#{path} '#{name}' is older than the English (now #{now})"
      end
    end
  end
end
