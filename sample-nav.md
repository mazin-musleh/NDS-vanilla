---
layout: page
layout_class: nds-has-sideinfo
sitemap: false  # internal test page: the sample menu of mainnav.yml, for scripts/check-mainnav*.mjs and check-nav-group.mjs
noindex: true
mainnav: mainnav
footer: footer
title: Sample Navigation
hero_style: "nds-flat"
hero_title: Sample Navigation
breadcrumb: []
lang: en
direction: ltr
sidemenu_mode: false
---

<!-- The body is the content template's, so the tests scroll and link inside a real page. -->
{% assign source = site.pages | where: "path", "templates/content-template.md" | first %}
{{ source.content }}
