# TEKVANZA Website - Agent Instructions

## Project
Static bilingual (Arabic RTL / English LTR) company website for TEKVANZA, an IT infrastructure services company in Egypt.
Stack: plain HTML, CSS, JS. No build step. Hosted on GitHub Pages from `main` (root).
**`main` is Production: every merge goes live immediately.**

## Hard rules
1. Never push to `main`. Work on a feature branch and open a Pull Request.
2. Never merge your own PR. Ahmed approves and merges.
3. Never change repo settings, Pages config, rulesets, secrets, or custom domain.
4. Never commit secrets, tokens, personal data, or internal notes.
5. Do not delete or rename existing pages/assets without explicit approval.
6. One focused change per PR; keep diffs small.

## Before any change
- Read the existing files and `git log` first. Do not recreate work that already exists.
- Treat the repo as the source of truth, not assumptions.

## Site conventions
- The site is served under the `/tekvanza/` subpath: use relative paths for CSS, JS, images, and links. Do not use root-absolute paths like `/css/...`.
- Every user-facing text change must be applied in BOTH Arabic and English.
- Preserve RTL layout and the Arabic mobile header behavior.
- Keep `sitemap.xml`, `robots.txt`, `manifest.json`, canonical tags, and meta/OG tags consistent when pages are added or renamed.
- Do not claim certifications, clients, or numbers that are not supplied by Ahmed. Portfolio items must stay marked as illustrative unless confirmed.
- Accessibility: WCAG 2.2 AA, alt text, visible focus, keyboard navigation, contrast.
- Performance: optimized images, no unnecessary libraries, no external scripts without approval.

## PR requirements
Each PR description must include:
- What changed and why
- Files touched
- How it was tested (pages opened, viewports checked: mobile/tablet/desktop, AR and EN)
- Risks and rollback (revert the PR)
- Screenshots for visual changes

## Reporting
Separate verified facts from assumptions. Do not say "done" without evidence (PR link, commit hash, check result).
