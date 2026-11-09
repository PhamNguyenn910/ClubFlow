# Responsive Screenshot Evidence

The nine images capture each ClubFlow page at **360, 768 and 1280 CSS pixels** with JavaScript disabled:

- `index-360.png`, `index-768.png`, `index-1280.png`
- `review-360.png`, `review-768.png`, `review-1280.png`
- `schedule-360.png`, `schedule-768.png`, `schedule-1280.png`

Screenshots were captured in Chromium with full-page capture enabled. The test browser rendered each source HTML file with the exact contents of its local CSS stylesheets. Those stylesheets were temporarily inlined in the capture document because direct local URL navigation was restricted in the capture environment; the submitted HTML and linked CSS files were not changed for this purpose.

Viewport and overflow measurements are recorded in `../checks/responsive-summary.md` and `../checks/responsive-results.json`.
