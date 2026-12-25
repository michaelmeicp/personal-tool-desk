# Michael · 工具桌
Traditional Chinese personal homepage and browser-only AV/LED calculator. Zero dependencies at runtime; no analytics, accounts, private notes or server storage.

## Interface v1.1
The overview now includes live built-in, favorite and local-bookmark counts; a compact responsive directory; explicit search clearing and empty-state recovery; visible focus; and separate calculator input/results cards. Stored data and calculator formulas are unchanged. Version 1.1.1 adds recovery protection: corrupted browser records cannot be overwritten by ordinary edits; raw backup is preserved until explicitly confirmed valid import.

## Build and test
`npm test` verifies calculator geometry, units, reverse calculation, invalid numeric inputs, rounding, URL safety and backup schemas. `npm run build` copies the static `site/` sources into `dist/`. Serve `dist/` using any static web server. `tests/browser.mjs` uses the pre-existing host Playwright installation and isolated Chrome; TEST_URL can target the deployment. The test runner's host paths are environment-specific; they are not runtime assets.

## Privacy
Built-in links are public. Added links/favorites are device/browser localStorage only. Export and import backups manually to move them. Storage failures are visible and leave the previous state unchanged. JSON import replaces local bookmarks after confirmation. URLs allow only http/https without embedded credentials. Text is rendered via textContent.

## LED assumptions
Physical dimension (mm) / pitch (mm) estimates pixel count. Actual module matrix governs construction resolution. Cabinet calculation accepts confirmed module pixel dimensions and requires explicit floor/nearest/ceil selection. No processor, port, bandwidth, compatibility or viewing-distance capacity assumptions.

Synthetic example: 2.9 m × 1.9 m at 2.5 mm → 1160 × 760 = 881600 pixels, 29:19, diagonal 136.49555766424976 inches (136.50 rounded).

Public manufacturer references: [Planar pixel pitch definition](https://www.planar.com/blog/2025/what-is-pixel-pitch-and-why-does-it-matter/) and [ROE Visual product specifications](https://www.roevisual.com/en/products/).

## Deployment
GitHub Pages serves the `dist/` directory using the repository Actions workflow. Source and public links only; custom browser data is never committed. This is a separate personal repository; Azea is linked without modifying that site.
