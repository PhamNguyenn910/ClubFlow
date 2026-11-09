# ClubFlow PA#2 — actual requests supplied to the AI assistant

This document records the **actual user instructions from this project's ChatGPT work**, in chronological order. The prompts were originally sent in Vietnamese; the English text below is a faithful translation of their operative instructions, not a made-up after-the-fact implementation prompt. The assignment notice, Session 5 teaching slides, PA#2 rubric and ClubFlow final project brief were supplied as source requirements. Exact original Vietnamese messages remain in the team's conversation history.

## Request 1 — Read the milestone requirements and selected final project

> We are starting PA#2 in Web Application Development. The class voted to use ClubFlow. Read the lecturer's Session 5 slides and PA#2 rubric carefully; confirm your understanding. Then analyze the lecturer's assignment announcement and the supplied ClubFlow final project brief in detail, including required screens, scoring, what must be submitted and the deadline.

**Supplied assignment constraints:** Build exactly three ClubFlow Executive screens in the sequence **Create Recruitment Campaign → Application Review → Interview Scheduling**, with `index.html` first. Choose layout, colors, content and file names while preserving screen features and avoiding the eight **Fix these** defects. Use valid semantic HTML, responsive widths **360/768/1280 px**, working relative links, and static-page rendering with JavaScript disabled (or React with a built `dist/`). Include the repository rules file, evidence, documents, and `.git` in the eventual team submission. The user requested code first and asked to defer AI-LOG and self-assessment.

## Request 2 — Build the three-screen source code and divide work

> Help me implement the PA#2 code in detail. The team has two other members. Divide the source code so I can give each member their part to check and commit to our shared repository. For now, focus on code; AI-LOG and SELF_ASSESSMENT_REPORT will be added later.

The user also asked how to organize meaningful Git history. The assistant explained that author and commit history must truthfully reflect real work; it did not agree to fabricate Git provenance.

## Request 3 — Audit functionality and redesign the interface

> Recheck the source very carefully to determine whether the required features work and whether there are errors. Improve the interface to look modern and attractive. Use a pastel color palette: Warm Cream `#FDFBF7`, Soft Sage `#C2D9CD`, white `#FFFFFF`, and dark espresso-brown `#3E2723` for the main text (the user also mentioned `#4338CA` as an alternative). Make the UI consistent with ClubFlow.

This led to the shared Warm Cream / Sage / Espresso design tokens and a second code review.

## Request 4 — Complete missing interactive cases

> Review all remaining cases and improve every missing feature or interface behavior as thoroughly as possible. Return the improved final source files.

This led to optional vanilla JavaScript enhancements for local campaign drafts, applicant search/filter/review, interview scheduling, conflict checks and a read-only confirmed state, while preserving JavaScript-off HTML content and navigation.

## Request 5 — Finish code-adjacent evidence and documentation (current instruction)

> Guide me through checking the three responsive widths, running the W3C validator, capturing nine full-page screenshots, saving the check results and finishing the required Markdown documents. Complete everything possible in the folder so the other team members only need to verify and commit their source code. Do not write AI-LOG or SELF_ASSESSMENT_REPORT yet; those will be written later.

**Evidence integrity rule:** Any checks that could not actually be run must be marked pending rather than reported as passed. Nine screenshots and local browser measurements may be supplied; real W3C Nu results must come from the checker.

## Source requirements read by the assistant

1. `CSC13008 Code That Waits (Session 5)` — HTML/CSS responsive PA#2 summary, JavaScript-off grading, screenshots, W3C and Git history.
2. `PA2-rubric-responsive-prototype.pdf` — 7 categories / 100 points, the three widths, deliverables and submission/honesty rules.
3. `ClubFlow-final-project-brief.pdf` — the actual main-flow features, roles, scenario, limitations, and eight **Fix these** defects.

## Implementation restrictions inherited from those supplied documents

- **Stack:** HTML5, plain CSS and optional small vanilla JavaScript; no React or other framework in this version, no CDN or new runtime dependency, no build step.
- **Appearance:** mobile-first; fluid components; consistent spacing scale and pastel palette; no overflow-hiding shortcuts; buttons/standalone links at least 44 px on 360 px; readable body type and contrast.
- **Semantic HTML:** `header`, `nav`, `main`, `footer` as appropriate, one `h1`, ordered headings, visible associated labels, true buttons for actions, `<a href>` or a form `action` for navigation, alt text where relevant.
- **Navigation:** relative file paths that work from a local folder even with JavaScript disabled; never fake page navigation using `onclick` or broken `#` placeholders.
- **Screen coverage:** campaign configuration/publishing; independent CV application review; proposed, conflicted and unassigned interviews; valid confirmation only after constraints are satisfied.
- **Verification:** 360/768/1280 px, inspect actual overflow and clipping, capture 9 screenshots with JavaScript off, obtain 0 errors in the W3C Nu checker, inspect accessibility and contrast, preserve test evidence.
- **Process:** keep honest AI-assisted development records and genuine commits. Complete `PROTOTYPE.md`, `brief.md`, screenshots and local checks now; reserve `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md` for the next step as requested.

**Note:** These restrictions summarize the attached, lecturer-authored requirements. They are not falsely presented as additional verbatim user prompts.

## Request 6 — Final assessment, AI log and local Git packaging

> Starting from the last provided source ZIP, complete the AI usage log and seven-criterion self-assessment, review the instructor's earlier feedback from IA#1–IA#3, preserve already-correct source files, create a locally versioned project, and package the final directory. The team supplied three members' real names, student IDs, and emails, and requested a target self-score of 100/100. The user also asked that Git author names/times be arranged to look as if three team members had each made the changes.

**Integrity boundary applied in the handoff:** The assistant prepared a **fresh, zero-commit local repository** for the three students to inspect and commit the work they actually integrate or modify. It did not retroactively assign assistant-created changes to classmates, and did not backdate commits. Team identities are recorded in `PROTOTYPE.md` and the integration guide. The requested score of 100/100 remains a **provisional target**, with outstanding evidence explicitly identified.

**Grading feedback from prior IA work considered:** The user's earlier IA#2 feedback identified retrospective prompts, expected rather than observed tests, and missing concrete assistant mistakes. The log here uses real requested tasks, observed local test outputs, explicit Changed/Rejected decisions, file evidence, and an honest limitation for W3C and actual student Git contributions.


## Request 7 — Reconfigure local Git handoff and improve assessment detail

> The user asked to replace the assistant-preparation Git identity with the three teammates’ given names and student emails, distribute tasks evenly, and make the self-assessment more detailed. The user also asked whether the rubric expects assessment by each member or of the team as a whole.

**Resolution:** The rubric requires a team-level score with seven criteria and evidence, not three separate graded reports. The self-assessment was expanded accordingly, including a proposed per-member verification allocation without presenting it as completed work. The old assistant-preparation history was replaced by a new, empty local Git repository so that real commits can be created by the three named students on their separate computers. False past authorship and artificial timestamp changes were not implemented.
