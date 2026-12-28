# frozen_string_literal: true

# Takes the pages the live site leaves out (`left_out`, from .github/live-site.py) off every list in _data:
# side menu, Library, search, header and footer. A group left with no items goes too. Any other build has no `left_out`.
class Unreleased < Jekyll::Generator
  priority :highest

  def generate(site)
    @out = Array(site.config['left_out']).map { |url| plain(url) }
    return if @out.empty?

    site.data.each { |name, value| site.data[name] = prune(value) }
  end

  private

  def plain(url) = url.to_s.sub(/[#?].*/, '').delete_suffix('.html').chomp('/')

  def prune(value)
    case value
    when Hash then value.transform_values { |item| prune(item) }
    when Array then value.map { |item| [item, prune(item)] }.reject { |before, item| out?(item) || emptied?(before, item) }.map(&:last)
    else value
    end
  end

  def out?(item) = item.is_a?(Hash) && item.values_at('url', 'href').compact.any? { |url| @out.include?(plain(url)) }

  def emptied?(before, item)
    item.is_a?(Hash) && item.any? { |key, value| value == [] && before[key] != [] }
  end
end
