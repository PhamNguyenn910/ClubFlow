# Full-page screenshot evidence

These nine PNGs were captured using headless Chromium with `java_script_enabled=False` at **360, 768 and 1280 CSS pixels** for each of the three ClubFlow screens.

The screenshots were generated from the *original document HTML* and the *exact local CSS files*, with CSS temporarily inlined **only inside the test browser** to bypass this environment's restriction on navigating to local URLs. The source files are unchanged in their stylesheet links. They are actual browser raster screenshots, not mocked UI images or cropped designs.

The nine required filenames are:

- `index-360.png`, `index-768.png`, `index-1280.png`
- `review-360.png`, `review-768.png`, `review-1280.png`
- `schedule-360.png`, `schedule-768.png`, `schedule-1280.png`

See `../checks/responsive-summary.md` and `../checks/responsive-results.json` for viewport and overflow measurements. For definitive course evidence, open the repository's actual HTML files on a team member's computer with JavaScript disabled and compare screenshots to the rendered pages; recapture any page that differs.
