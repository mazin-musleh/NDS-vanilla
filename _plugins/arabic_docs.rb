# frozen_string_literal: true

# An Arabic doc page (ar/components/foo.md) is written freely; the technical parts come from components/foo.md.
#   ## Title {#id}          starts a section, wrapped in the doc markup; the id matches the English one
#   {% en markup "Title" %} on a line of its own pulls that whole section from foo.md, in English, with an Arabic title
#   {% en #dm-actions %}    on a line of its own, inside a written section, pulls one demo by its id, with its options
# The words on a demo's options and buttons are in _data/ar/options.yml (docs_canon.rb); `options:` in the front matter wins.
#   - {menu-11} **Title:** text   in the features section, one card with that icon
# The version tags come from foo.md, and the side menu from sidemenu.yml, named and linked in Arabic.
# Front matter `read:` holds the English version each written section was checked against.
# A page that cannot build is left out with an error in the log: one bad page never stops a deploy.
require 'digest'

class ArabicDocs < Jekyll::Generator
  priority :lowest
  # .github/live-pages.py holds the same folders and the same pull pattern.
  DOC = %r{\Aar/(?:foundations|components|ui-shell|layout|utilities|core)/(?!index\.md)[^/]+\.md\z}
  PULL = /^\{%-?\s*en\s+(#?[\w-]+)(?:\s+(["'])(.+?)\2)?\s*-?%\}[ \t]*$/
  HEAD = /^## (.+?) \{#([\w-]+)\}[ \t]*$/
  # A quoted attribute can hold a `>`.
  TAG = /<script type="text\/html"(?:[^>"]|"[^"]*")*>/
  CARD = /^- \{([\w-]+)\} \*\*(.+?):\*\* (.+)$/

  def generate(site)
    @pages = site.pages.to_h { |page| [page.path, page] }
    docs = @pages.select { |path, _| path.match?(DOC) }
    return if docs.empty?

    # Checked first, all of them: a link in one page must not point at another that is left out.
    docs.each do |path, page|
      next unless (problem = problem(page, path))

      Jekyll.logger.error 'Arabic docs:', "#{path} is left out of the site: #{problem}"
      site.pages.delete(page)
      @pages.delete(path)
      docs.delete(path)
    end
    # The Library and the site search name and link an entry that has an Arabic page (library-list.html, search-list.html).
    (site.data['ar'] ||= {})['twins'] = docs.to_h do |path, page|
      [@pages[path.delete_prefix('ar/')].url, { 'url' => page.url, 'title' => page.data['hero_title'] || page.data['title'],
                                                'description' => page.data['hero_description'], 'last_edit' => page.data['last_edit'] }]
    end
    arabic = site.data.dig('ar', 'catalog') || []
    missing = (site.data['catalog'] || []).map { |entry| entry['url'] } - arabic.map { |entry| entry['url'] }
    Jekyll.logger.warn 'Arabic docs:', "_data/ar/catalog.yml has no #{missing.join(', ')}" if missing.any?
    if (items = site.data.dig('sidemenu', 'sidemenu'))
      @labels = site.data.dig('ar', 'labels') || {}
      # A title still in English there is no better than the menu's own label.
      @titles = arabic.select { |entry| entry['title'].to_s.match?(/\p{Arabic}/) }.to_h { |entry| [entry['url'], entry['title']] }
      site.data['sidemenu']['sidemenu-ar'] = menu(items)
    end
    docs.each do |path, page|
      build(page, path)
    rescue StandardError => e
      Jekyll.logger.error 'Arabic docs:', "#{path} is left out of the site: #{e.message}"
      site.pages.delete(page)
    end
  end

  private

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

  # A demo with what its builder reads: the canons its Variants rows swap in, its JS form, and a Liquid capture it prints.
  def sample(id, english, all, pulled)
    return '' if pulled.include?(id) || !all[id]

    pulled << id
    source = english.content.gsub("\r", '')
    head = all[id][TAG]
    table = head[/data-variants="([^"]+)"/, 1]
    needs = [head[/data-js="([^"]+)"/, 1], *source[/(?:^\|.*\n)+(?=\{: ##{Regexp.escape(table.to_s)}\b)/].to_s.scan(/canon `#([\w-]+)`/).flatten].compact
    captures = source.scan(/^(\{%-?\s*capture (\w+).*?endcapture\s*-?%\})/m)
    printed = captures.select { |_, name| all[id].match?(/\{\{-?\s*#{name}\b/) }.map(&:first)
    [*printed, all[id], *needs.map { |need| sample(need, english, all, pulled) }].reject(&:empty?).join("\n\n")
  end

  def build(page, path)
    english = @pages[path.delete_prefix('ar/')]
    prefix, parts = sections(english)
    all = samples(english)
    pulled = []
    folder = File.dirname(english.path)
    page.data = { 'since' => english.data['since'], 'updated' => english.data['updated'], 'sidemenu' => 'sidemenu-ar' }.merge(page.data)
    used = []
    place = ->(text) { text.gsub(PULL) { links(sample($1.delete_prefix('#'), english, all, pulled), folder) } }
    page.content = page.content.gsub("\r", '').split(/(?=^## .+\{#)|(?=^\{%-?\s*en\s+[\w])/).map do |chunk|
      if (pull = chunk.match(/\A#{PULL}/))
        used << pull[1]
        pulled.concat(samples_in(parts[pull[1]]))
        links(english_part(parts[pull[1]], pull[3]), folder) + place[pull.post_match]
      elsif (head = chunk.match(HEAD))
        used << head[2]
        section("#{prefix}#{head[2]}", head[2], head[1], place[head.post_match], parts[head[2]])
      else
        place[chunk]
      end
    end.join("\n")
    # The options of a demo pulled alone come from the hidden Variants section.
    if parts['variants'] && !used.include?('variants') && pulled.any? { |id| all[id].to_s[TAG].to_s.include?('data-variants=') }
      used << 'variants'
      page.content += "\n#{links(english_part(parts['variants'], nil), folder)}\n"
    end
    report(path, parts, used, pulled, page.data)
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

  def section(id, name, title, body, english = nil)
    body = cards(body) if name == 'features' && body.match?(CARD)
    look = english.to_s[/\A<section[^>]*\sclass="([^"]*)"/, 1] || "nds-content-section nds-doc-#{name}"
    %(<section id="#{id}" class="#{look}">\n  <div class="nds-section-wrapper">\n    <div class="nds-section-head">\n      <h2 class="nds-section-title">#{title}</h2>\n    </div>\n    <div class="nds-section-body nds-prose" markdown="1">\n\n#{body.strip}\n\n</div>\n  </div>\n</section>\n)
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
      "#{start}#{arabic?(target) ? '../' : '../../'}#{target}"
    end.gsub(/\]\(([a-z][\w-]*)(?=[#)])/) do
      arabic?("#{folder}/#{$1}") ? $& : "](../../#{folder}/#{$1}"
    end
  end

  def arabic?(target) = @pages.key?("ar/#{target.delete_suffix('.html')}.md")

  def samples_in(part) = part.scan(TAG).map { |tag| tag[/\sid="([^"]+)"/, 1] }

  def report(path, parts, used, pulled, data)
    read = data['read'] || {}
    skip = Array(data['skip'])
    parts.each do |name, source|
      # Pulled code is never old, so only the words count.
      now = Digest::SHA1.hexdigest(source.gsub(%r{<script\b.*?</script>}m, ''))[0, 6]
      missing = used.include?(name) ? samples_in(source) - pulled : []
      Jekyll.logger.warn 'Arabic docs:', "#{path} leaves out #{missing.map { |id| "##{id}" }.join(', ')} of '#{name}'" if missing.any? && !skip.include?(name)
      if !used.include?(name) && !skip.include?(name)
        Jekyll.logger.warn 'Arabic docs:', "#{path} leaves out '#{name}'. Add it, or list it in skip:"
      elsif read.key?(name) && read[name].to_s != now
        Jekyll.logger.warn 'Arabic docs:', "#{path} '#{name}' is older than the English (now #{now})"
      end
    end
  end
end
