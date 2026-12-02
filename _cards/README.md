# Approved card finish

Approved 17 November 2026. The added decorated etched frame belongs **only on the back**.

The front keeps its original tatreez, corner flowers, separators, printed information and photo. Its added finishes are the approved fine surface texture and the option 1 printed-serif footer approved on 1 December 2026. All 1500 × 2100 source fronts and 750px thumbnails are preserved byte for byte. The website uses a shared surface layer instead of recompressing the photographs. Sharing composites that same layer into the existing image export; the creator, review and inspiration card also use it.

`approved-finish.json` records the selection. `assets/card-finish-v1/front-surface.svg` contains the exact grain settings and protected photo/icon regions from the approved study. Render it using multiply compositing. Do not bake it into the source and also overlay it in the browser.

Texture alignment corrected 1 December 2026: the white mask follows the original notched panel, using its native path scaled by 1500/1060. The type-badge exclusion is centered at (1309.405983, 170.732353), with radii (43.931624, 44.576471), including 2px for its antialiased rim. This corrects the offset halo and protects the bevel; it does not move or resize the original badge, type, photograph or frame. `node --test _site-checks/card-surface.test.cjs` verifies these protected regions.

`build-backs.mjs` produces three full-resolution back designs and small filter thumbnails. The source back artwork is stored losslessly in `sources/`. The back uses the original logo, the woven hidden-heart pattern, framed centerpiece and decorated etched border. City text remains NYC, as in the approved artwork; these website backs are category illustrations, not geographic data.

Future front cards automatically receive the finish through the shared rendering functions. Keep using the existing V12 card compositor and its photo/crop/stat preservation rules. The deck box remains a separate study.

Validation: run `node --test _site-checks/*.test.cjs` and `node _site-checks/card-finish.browser.mjs`. The browser check blocks notification and submission requests.

Rollback: revert the release commit, then publish normally. No source photos or card records need restoration.

## Approved footer

Option **01 Printed serif / Georgia Bold**, approved 1 December 2026, replaces the old decorative handle lettering on all front cards. The original tatreez crest, burgundy ink and placement remain. `@friend_not_phoe` is fixed vector artwork in `_cards/sources/footer-serif-path.json`; do not retype it using a fallback font. Native ink width is 140 at center x530, bottom y1479, on the 1060 × 1484 design grid.

Run `node _cards/build-footer.mjs` after an approved footer-source change. It builds `assets/card-finish-v1/footer-{blue,green,gold}.svg`. The background/crest is a tiny, registered source-art crop; the lettering stays vector. Composite the full-size SVG **source-over**, after the multiply paper layer, without resizing the card. Only export pixels x639…860, y2006…2099 may change. Never burn it into the original WebPs and also add the browser layer.

The site marks every front wrapper with `data-card-color`; CSS supplies the matching footer on grid, entrance, map and detail views. Creator previews carry matching SVG images through color changes and review. Canvas exports use `FnpCardFinish.paint(ctx, color)`. Sharing hashes and composites the same footer. Package/print exports mark `footerBaked: true` and must not receive another overlay. Older source masters can keep the old footer beneath this replacement; the shared finish is authoritative.

## Vibes punctuation

Approved 23 November 2026: declarative sentences in Vibes, including the final
sentence, end with a period. Preserve existing question marks, exclamation marks
and intentional ellipses. Do not duplicate punctuation or change the wording.
Apply approved copy consistently to the card artwork, search metadata, share
pages and print files. Original submission records remain a historical record.

## Card sharing

After adding or editing a card, run `node _cards/build-shares.mjs` before publishing. It builds `/<place-name>/` pages with per-card Open Graph metadata, versioned preview images and opaque 1500 × 2100 JPEG attachments. The website shares the clean URLs without query strings. Old `/cards/<slug>/` and `#card/` links still open the correct card at its new address. The builder reuses unchanged images, refreshes the manifest cache key, and regenerates the public card and article pages. Keep generated pages, JPEGs, the manifest and `index.html` in the same release.

The shared paper surface is baked into these JPEGs exactly once. Do not add a second surface to them. The website continues to use its unchanged V12 WebP files plus the shared CSS surface.


## Article and card URLs

Article titles and place names use lowercase, hyphenated root paths, such as
`/from-a-friend-to-infinity/`, `/for-us-amongst-friends/`, and `/mary-os/`.
The shared slug rules live in `assets/site-v3/routes.js`. Duplicate names and
existing-path conflicts stop the page builder before it overwrites anything.

After editing `index.html`, article content, or article artwork, run
`node _cards/build-routes.mjs`. This rebuilds every page from the current app
shell, preserving the root asset base, and refreshes article share previews,
`assets/site-v3/page-routes.json`, and `sitemap.xml`. Article text is present in
the static HTML as well as the interactive app. Card pages keep the same viewer
and support browser Back/Forward and refreshes at their own URL.

Run `node --test _site-checks/*.test.cjs` and
`node _site-checks/clean-routes.browser.mjs` before publishing URL changes.
The browser check serves the checkout itself, blocks external analytics, and
checks every generated address, old links, history, mobile, and planet swapping.
For production verification, set `FNP_ROUTE_TEST_URL=https://friendnotphoe.com`.
