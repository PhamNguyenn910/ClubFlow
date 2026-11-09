# Responsive Layout Measurements

**Browser:** Chromium 144.0.7559.96 (Linux)
**Viewport height:** 850 CSS px
**Capture:** Full-page, device scale factor 1, JavaScript disabled

Each source HTML page was rendered with the exact content of its linked local CSS files. Local stylesheets were temporarily inlined in the capture browser to accommodate restrictions on local URL navigation. The submitted HTML and CSS files were not modified by the capture method.

The audit checked viewport/client width, page-level horizontal scrolling, elements extending beyond the right edge, and standalone interactive targets below 44 px. The recorded results were:

| Page | Width | Client width | Scroll width | Off-right elements | Small standalone targets | Screenshot |
|---|---:|---:|---:|---:|---:|---|
| `index.html` | 360 | 360 | 360 | 0 | 0 | `index-360.png` |
| `index.html` | 768 | 768 | 768 | 0 | 0 | `index-768.png` |
| `index.html` | 1280 | 1280 | 1280 | 0 | 0 | `index-1280.png` |
| `review.html` | 360 | 360 | 360 | 0 | 0 | `review-360.png` |
| `review.html` | 768 | 768 | 768 | 0 | 0 | `review-768.png` |
| `review.html` | 1280 | 1280 | 1280 | 0 | 0 | `review-1280.png` |
| `schedule.html` | 360 | 360 | 360 | 0 | 0 | `schedule-360.png` |
| `schedule.html` | 768 | 768 | 768 | 0 | 0 | `schedule-768.png` |
| `schedule.html` | 1280 | 1280 | 1280 | 0 | 0 | `schedule-1280.png` |

All nine measured cases passed these geometry checks. The corresponding images are under `screenshots/`, and the raw measurements are in `checks/responsive-results.json`. Local browser geometry does not establish formal HTML validity.
