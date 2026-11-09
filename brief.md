# ClubFlow PA#2 — Development Brief and Requests

The following requests were made during our PA#2 work with ChatGPT. They are translated from the original Vietnamese conversation for the English-language submission; the quoted passages preserve the substance and sequence of the requests.

## Request 1 — Understand the assignment before implementation

> We are starting PA#2 for CSC13008 Web Application Development, using ClubFlow as the selected project. Read the Session 5 slides, the PA#2 rubric and the ClubFlow project brief carefully. Explain the required screens, evaluation criteria, submission files and deadline before we start coding.

We supplied the course materials and the ClubFlow project brief as references. The implementation had to cover one Club Executive's flow: **Create Recruitment Campaign → Application Review → Interview Scheduling**, with `index.html` as the entry page and none of the eight issues in the brief's **Fix these** list.

## Request 2 — Build the prototype with clear constraints

> Implement the three-screen ClubFlow prototype, with a sensible division of work across our three team members. Focus on the source code first; we will complete AI-LOG and Self-Assessment after reviewing and testing the prototype.

Implementation constraints supplied with the assignment:

- Use **static HTML5, plain CSS and optional vanilla JavaScript**, without React, a build step or additional dependencies.
- Keep all three pages meaningful with **JavaScript disabled**. Main-flow navigation must use relative links or real HTML form actions, not JavaScript navigation or `href="#"`.
- Use semantic landmarks, one `h1` per page, a logical heading hierarchy, visible form labels and appropriate link/button elements.
- Design mobile-first for **360, 768 and 1280 CSS pixels**, without page-wide horizontal scrolling, clipped content, arbitrary fixed widths or an `overflow-x: hidden` workaround. Standalone mobile actions must be at least 44 px high.
- Use coherent sample data, including long Vietnamese names, consistent dates, application-level decisions, and a real scheduling conflict; avoid the eight specified ClubFlow reference defects.
- Apply one consistent CSS spacing scale and accessible text/button contrast. Record responsive screenshots, browser checks and W3C results.

## Request 3 — Audit the initial result and refine the visual design

> Check the source carefully for missing behavior and errors. Make the interface cleaner and more modern while retaining the ClubFlow workflow. Use a pastel palette with Warm Cream `#FDFBF7`, Soft Sage `#C2D9CD`, white `#FFFFFF`, and Dark Espresso `#3E2723` for the primary text.

The design review also asked for a consistent layout, readable detail panels, strong primary actions and robust mobile behavior rather than visual decoration alone.

## Request 4 — Revisit incomplete functions and edge cases

> Review the three pages again and address the remaining incomplete controls and workflow cases. Make the prototype as complete as practical while keeping the code understandable and preserving the static content that is visible without JavaScript.

The areas reviewed were campaign date rules and drafts, application search and independent review decisions, and scheduling conflicts, unassigned applications and confirmation constraints. Any extra interaction was to remain **browser-local demo behavior**, not a claimed backend.

## Request 5 — Verify the deliverables and supporting evidence

> Check the responsive layouts at the three required sizes, prepare nine full-page screenshots, test the project, record the results and finish the required Markdown documents. Review the code thoroughly and avoid unnecessary changes to files that already work.

Follow-up requests covered a rubric-aligned AI-LOG, a detailed **team-level** Self-Assessment, and a local Git repository containing the actual project history. The team requested a self-assessment total of **100/100**.

## References used

- `PA2-rubric-responsive-prototype.pdf` — milestone constraints, seven scoring criteria and required evidence.
- `ClubFlow-final-project-brief.pdf` — Executive flow, business rules and the eight **Fix these** items.
- CSC13008 Session 5 materials — the static/JavaScript-off workflow and verification expectations.

These reference PDFs and slides informed the requests; they are not additional application dependencies.
