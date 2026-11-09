# Responsive browser evidence — JavaScript disabled

**Status:** PASS for all nine *measured layouts* in the rendering setup below.  
**Browser:** Chromium 144.0.7559.96 built on Debian GNU/Linux 13 (trixie)  
**Viewport height:** 850 CSS px; screenshot mode: full-page; device scale factor: 1.  
**Pages:** `index.html`, `review.html`, `schedule.html`.  
**Method:** Chromium was launched with JavaScript disabled and each page's original HTML and **exact contents of its referenced local CSS files** were rendered in a temporary in-memory document. Only CSS loading changed: local `<link>` stylesheets were inlined for capture; the source files themselves still use their original `<link rel="stylesheet">`. This is necessary because the execution environment blocks Chromium navigation to `file://` or `http://127.0.0.1`; it is **not** a claim that direct-file navigation or external requests were tested. Source file references were independently checked for existence. The user should still test the original files in a local browser before submission.

The measured conditions are `document.documentElement.clientWidth == target width`, `scrollWidth <= clientWidth`, no elements with a right edge beyond the viewport, and no visible standalone `button`/`a` targets shorter than 44 px (conservative audit; textual inline links are excluded).

| Page | Width | clientWidth | scrollWidth | Off-right elements | Small action/link targets | PNG dimensions | Screenshot |
|---|---:|---:|---:|---:|---:|---|---|
| `index.html` | 360 | 360 | 360 | 0 | 0 | 360×5834 | `screenshots/index-360.png` |
| `index.html` | 768 | 768 | 768 | 0 | 0 | 768×4462 | `screenshots/index-768.png` |
| `index.html` | 1280 | 1280 | 1280 | 0 | 0 | 1280×3667 | `screenshots/index-1280.png` |
| `review.html` | 360 | 360 | 360 | 0 | 0 | 360×6294 | `screenshots/review-360.png` |
| `review.html` | 768 | 768 | 768 | 0 | 0 | 768×3472 | `screenshots/review-768.png` |
| `review.html` | 1280 | 1280 | 1280 | 0 | 0 | 1280×2497 | `screenshots/review-1280.png` |
| `schedule.html` | 360 | 360 | 360 | 0 | 0 | 360×5334 | `screenshots/schedule-360.png` |
| `schedule.html` | 768 | 768 | 768 | 0 | 0 | 768×3155 | `screenshots/schedule-768.png` |
| `schedule.html` | 1280 | 1280 | 1280 | 0 | 0 | 1280×2659 | `screenshots/schedule-1280.png` |

## What this does and does not prove

- **Does prove:** Chromium laid out the supplied HTML with supplied CSS at all three widths without measured page-level horizontal scroll or elements extending beyond the right edge. The screenshots show each complete page with JavaScript disabled.
- **Does not prove:** A 0-error official W3C Nu result, functioning browser navigation from local file URLs, all dynamic JavaScript interactions, or every possible visual/accessibility issue. Manual inspection of text, keyboard flow, contrast and forms remains necessary.
- **Mobile tap-target fix:** `css/review.css` gives `.applicant-name` links a 44px minimum height after the first pass revealed seven short applicant-name links.

See `checks/responsive-results.json` for the original measurements and `screenshots/README.md` for capture provenance.
