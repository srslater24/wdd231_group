# Front-end source layout

## Active CSS
- css/tokens.css: shared design tokens and the light/dark palettes.
- css/base.css: reset, body defaults, controls, focus, and hidden state.
- css/layout.css: site navigation, page layout, footer, and theme button.
- css/build-tracker.css: Build Tracker form, item cards, rarity, and saved builds.
- css/content-pages.css: About and Gallery page components.

## Active JavaScript
- js/site.js: shared page entry point.
- js/theme.js: theme preference, persistence, and toggle state.
- js/api.js: external survivor and item requests.
- js/build-storage.js: saved build persistence.
- js/build-ui.js: checkbox and rarity-filter rendering.
- js/build-tracker.js: Build Tracker event flow and page orchestration.

The original files in src/ remain unchanged as rollback copies. The HTML pages now load the modules in the folders above.
See ../public/docs/COMPETENCY-EVIDENCE.md for the final pass-off checklist and team evidence log.
