# Nawabig scoped completion

## Current request — three verified repair stages

### Stage 1 — owner AI summary formatting
- [ ] Inspect the existing Gemini prompt and preserve the working splash, owner gate, preview, copy, cancel and approval flow.
- [ ] Prevent title/body duplication while preserving every original word, point count and order; reject mismatches and allow retry.
- [ ] Produce genuinely varied safe formatting (headings, sizes, colors, bold, italic and underline) without identical point templates.
- [ ] Test 5-, 10- and 20-point safe fixtures, including preview/copy/cancel/approval/save/reopen and unchanged originals before approval.

### Stage 2 — existing authentication repair
- [x] Confirm email/password authentication is enabled on the existing backend; keep Google and email confirmation unchanged.
- [ ] Audit and minimally repair email sign-in, sign-up with password confirmation, session restoration and clear errors.
- [ ] Test existing-account sign-in, real new-account sign-up, duplicate handling, session restoration and Google without using Owner as a student.

### Stage 3 — curriculum extraction without lesson merging
- [ ] Trace PDF, text-file and direct-text heading/boundary parsing and all reprocessing paths.
- [ ] Fix root causes of merging or dropping short/similar lessons while preserving names, order, pages and full explanations.
- [ ] Test safe PDF and direct-text fixtures with exact lesson counts and no merging; never process real curriculum for testing.

### Final verification and preservation
- [ ] Run focused tests, TypeScript and Build; inspect browser/runtime results.
- [ ] Re-read saved safe test content and clean up only temporary test records.
- [ ] Report PASS, FAIL and NOT TESTED separately, including any blocker and the exact stopping point.
- [ ] Commit only scoped source/test changes after verification.

## Previously completed — preserve, do not repeat
- Startup light/dark supplied artwork, 2.3-second duration and existing `/auth` transition.
- Owner AI summary editor, existing-key Gemini access, owner authorization and nine prior summary-integrity tests.
- Owner smart breadcrumb, legacy book-upload flow, owner-managed onboarding tour, official logo and referral wording.
- Lesson-content error propagation and owner lesson reads; student navigation and permissions remain unchanged.
- Existing data baseline observed before edits: 6 auth users/profiles, 725 lessons/content rows, 141 units, 133 curriculum drafts and 4 AI keys.
