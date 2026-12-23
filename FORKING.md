# Run or fork NDS

This setup is for your own fork, or to run the docs site.

**Requirements:** Ruby 3.x and Bundler to run Jekyll. Node.js 18+ only if you edit `_js/` source (Terser bundles and minifies it).

## 1. Install Ruby and Bundler

**Windows:** install [RubyInstaller with Devkit](https://rubyinstaller.org/downloads/) (3.x + Devkit), then run:

```powershell
gem install bundler
```

**macOS:**

```bash
brew install ruby
echo 'export PATH="/opt/homebrew/opt/ruby/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
gem install bundler
```

**Linux (Debian/Ubuntu):**

```bash
sudo apt install -y ruby-full build-essential zlib1g-dev
gem install bundler
```

**Linux (Fedora/RHEL):**

```bash
sudo dnf install -y ruby ruby-devel @development-tools
gem install bundler
```

## 2. Clone and run

```bash
git clone https://github.com/mazin-musleh/NDS-vanilla.git
cd NDS-vanilla
bundle install
npm install                       # installs Terser, only needed if you edit _js/
bundle exec jekyll serve          # http://localhost:4002/NDS-vanilla/
```

The server also prints a LAN URL. Open it on a phone on the same network to check RTL layouts and touch targets on real hardware.

For a fork, clone your own copy instead, then link it to this repository, so that `git pull upstream main` brings in new changes:

```bash
git clone https://github.com/YOUR-NAME/NDS-vanilla.git
cd NDS-vanilla
git remote add upstream https://github.com/mazin-musleh/NDS-vanilla.git
```

## Other commands

```bash
bundle exec jekyll build          # production build to _site/
ruby _plugins/js_processor.rb     # rebuild assets/js/*.min.js after any _js/ change
```

## Troubleshooting

- **`cannot load such file -- webrick`**: Ruby 3.x removed it from the standard library. Run `bundle install`, then use `bundle exec jekyll serve`, not plain `jekyll serve`.
- **Port 4002 in use**: run `bundle exec jekyll serve --port 4050`.
- **Terser errors**: run `npm install` first, so `node_modules/terser` exists.

## Re-brand a fork without merge conflicts

Keep `_config.yml` unchanged. Put your overrides in a second file. Jekyll merges config files from left to right, so the later file wins:

```yaml
# _config.local.yml: your fork's brand overrides
title: "Ministry of X Portal"
brandName: "MOX"
brandLogo: assets/img/mox-logo.svg
brandNameColor: "#0a3d62"
brandSlogan: "Digital Services"
hero_image: assets/img/mox-hero.webp
brand: mox
og_image: assets/img/mox-cover.webp
```

Build with both files:

```bash
bundle exec jekyll serve --config _config.yml,_config.local.yml
bundle exec jekyll build --config _config.yml,_config.local.yml
```

**Commit `_config.local.yml` to your fork.** Despite its name, it holds shared brand settings, so every clone and CI job must use it. Upstream NDS does not ship this file, so `git pull upstream main` never conflicts with it. Upstream changes to `_config.yml` (version, toggles, defaults) also merge cleanly.
