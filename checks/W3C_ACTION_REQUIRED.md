# Official W3C Nu validation — action required

**Status: NOT YET EXECUTED.** This file is a truthful record of a test that could not be completed in the assistant's execution environment. The network cannot reach the official W3C Nu file-upload endpoint. **Do not rename this note to `validator-index.txt` or claim 0 errors.**

## How to complete the lecturer's required check

1. Open **https://validator.w3.org/nu/** in a normal browser with Internet access.
2. Select **Check by file upload** (NOT Check by URI; the source files are local).
3. Upload the actual unmodified project-root `index.html` from your team's final working repository.
4. Run **Check**. If there are any **Errors**, fix them in `index.html`, rerun the check, and recapture the page screenshot if a visual change occurs.
5. Once the checker shows **0 errors**, capture the complete result screen as `checks/validator-index.png`, or save/copy the actual checker result as `checks/validator-index.txt`. Warnings are allowed by the rubric, but should be reviewed.
6. Repeat for `review.html` -> `checks/validator-review.png` (or `.txt`) and `schedule.html` -> `checks/validator-schedule.png` (or `.txt`).
7. Only after those files exist and show real successful checker output should `PROTOTYPE.md` / self-assessment make a 0-error claim.

### Notes

- Because this submission uses **static HTML** rather than React, upload the *actual three source HTML files*. Do not submit an empty React shell.
- The checker may report only warnings; this satisfies the rubric's **0 errors** requirement but warnings should still be reviewed.
- The local results in this directory inspect document structure, links, sample data and browser geometry; they are **not equivalent to a W3C Nu conformance result**.
- Commit the final validator evidence with the actual code version that was checked.

### File naming the grader expects

| Page | Required evidence |
|---|---|
| `index.html` | `validator-index.png` or `validator-index.txt` |
| `review.html` | `validator-review.png` or `validator-review.txt` |
| `schedule.html` | `validator-schedule.png` or `validator-schedule.txt` |
