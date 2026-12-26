/* NDS.Link — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Link.init()   tag every external <a> on the page — safe to call again
 * Events:
 *   (none)
 * Hooks:
 *   data-no-external   on a link or any ancestor — opt that subtree out of tagging
 *   .nds-external      the class the component adds; add it yourself to FORCE the badge
 *                      on a link it would otherwise skip
 * Gotchas:
 *   - "External" means a different hostname from the page. A tagged link gets the
 *     .nds-external badge class plus target="_blank". No rel is forced — browsers
 *     imply noopener for target="_blank"; set rel yourself if you want noreferrer.
 *   - Icon-only and image-only links are skipped, because the trailing badge clashes.
 *     An icon-only .nds-btn is skipped too. App links (whatsapp://) are not websites, so never tagged.
 *   - Block content inside the link (`<a><p>…</p></a>`, editor markup) moves the
 *     badge to the deepest last block: the link gets .nds-external-block and
 *     that block gets .nds-external-badge.
 *   - Call init() again after you inject links or change one: it also takes back a tag that no longer fits.
 */
(function () {
    'use strict';

    // Text the eye reads: an SVG's <title> is not.
    function hasOwnText(el) {
        var text = el.textContent;
        if (text.trim()) el.querySelectorAll('svg').forEach(function (svg) { text = text.replace(svg.textContent, ''); });
        return !!text.trim();
    }

    // Image/icon-only links (e.g. `<a><img></a>`, `<a><svg></svg></a>`)
    // skip auto-tagging because the trailing badge clashes visually. Authors can
    // still force the badge by adding `nds-external` themselves.
    function isIconOrImageOnly(link) {
        return !hasOwnText(link) && !!link.querySelector('i, img, svg, picture, .nds-icon');
    }

    // Editors wrap link text in blocks (`<a><p>…</p></a>`), which pushes the
    // anchor's ::after badge onto a line of its own. Badge the deepest last
    // block with text instead, so it stays on the text line.
    // ponytail: tag allowlist, not computed display — getComputedStyle before
    // first paint forces a whole-document style pass.
    var blockTags = { P: 1, DIV: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, LI: 1, UL: 1, OL: 1, BLOCKQUOTE: 1, FIGURE: 1, FIGCAPTION: 1, SECTION: 1, ARTICLE: 1 };
    function findBadgeHost(link) {
        var host = link, node = link.lastChild, hasText = hasOwnText(link);
        while (node) {
            if (node.nodeType === 1 && (!hasText || hasOwnText(node))) {
                if (blockTags[node.tagName] !== 1) break;
                host = node; node = node.lastChild;
            } else if (node.nodeType === 3 && node.data.trim()) break;
            else node = node.previousSibling; // an image under the text, a framework's comment
        }
        return host;
    }

    // Links this script tagged → what it wrote, so a later init() can take it back.
    var tagged = new WeakMap();

    // A web address on another host. An app link (whatsapp://) has a hostname too, but no page to open in a tab.
    function isExternal(link) {
        return /^https?:$/.test(link.protocol) && link.hostname !== location.hostname;
    }

    // The element to badge, or null for a link to leave alone. Guards are layout-free
    // (hostname/closest/classList), ordered hostname-first so internal links short-circuit immediately.
    function getBadgeHost(link, isForced) {
        if (!isExternal(link)) return null;
        if (link.closest('[data-no-external]')) return null;
        if (link.classList.contains('nds-btn') && link.classList.contains('nds-icon-only')) return null;
        // Text-only links (most) skip the walk, so it is never even compiled there.
        if (!link.lastElementChild) return link;
        if (!isForced && isIconOrImageOnly(link)) return null;
        return findBadgeHost(link);
    }

    // The link changed since its tag: a framework gave it another href or other content.
    function untag(link, record) {
        tagged.delete(link);
        if (!record.isForced) link.classList.remove('nds-external');
        if (record.host !== link) {
            link.classList.remove('nds-external-block');
            record.host.classList.remove('nds-external-badge');
        }
        // An external link keeps its new tab, also one that opts out of the badge; in an editor, the user picks it.
        if (record.isTargetOurs && !isExternal(link) && !link.closest('[contenteditable]') && link.getAttribute('target') === '_blank') link.removeAttribute('target');
    }

    // Tag an external link: add the .nds-external badge class + target="_blank".
    function markExternal(link) {
        var record = tagged.get(link);
        var isForced = record ? record.isForced : link.classList.contains('nds-external');
        var host = getBadgeHost(link, isForced);
        if (record && record.host !== host) untag(link, record);
        if (!host) return;
        if (!tagged.has(link)) {
            tagged.set(link, { host: host, isForced: isForced, isTargetOurs: record ? record.isTargetOurs : !link.hasAttribute('target') });
        }
        link.classList.add('nds-external');
        if (host !== link) {
            link.classList.add('nds-external-block');
            host.classList.add('nds-external-badge');
        }
        link.setAttribute('target', '_blank');
    }

    // Tag every external anchor in one straight pass. No getBoundingClientRect —
    // the guards never read layout, so this forces no reflow and can run eagerly
    // (before first paint), tagging above-the-fold links so the .nds-external
    // ::after badge is present on the first frame with no CLS. Off-screen links
    // tag in the same pass; their badge shifts only below the fold (no visible
    // CLS) and is already in place by the time they scroll into view.
    // Only an href with an authority (`//`) can leave the site, so relative,
    // hash, mailto and tel links never reach the hostname parse. A tagged link is read again:
    // its href may be internal now.
    function init() {
        const anchors = document.querySelectorAll('a[href*="//"], a.nds-external');
        for (let i = 0; i < anchors.length; i++) markExternal(anchors[i]);
    }

    NDS.Link = { init };
})();
