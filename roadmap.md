# Nawabig scoped completion

## Current request — three verified repair stages

### Stage 1 — owner AI summary formatting
- [x] Inspect the existing Gemini prompt and preserve the working splash, owner gate, preview, copy, cancel and approval flow.
- [x] Prevent title/body duplication while preserving every original word, point count and order; reject mismatches and allow retry.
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

## Exact stopping point — 2026-12-08
- Stage 1 now uses validated AI presentation plans, exact source-text/order comparison on server and client, rich clipboard copying, and stale-preview invalidation. No automatic approval.
- PASS: 66 tests, including 5/10/20-point lossless plans, same-count substitution/reordering/duplication rejection, punctuation/diacritics and long-point preservation. Automatic build log: build OK.
- Live Gemini 5-point run: rejected an invalid segment at point 4; original remained unchanged. No successful preview/copy/cancel/approval/save/reopen verified. 10/20 live runs and mobile remain NOT TESTED.
- All temporary unpublished curriculum rows and temporary owner-role/gate grants were removed by their returned IDs. Original curriculum and AI keys untouched.
- Stage 2 inspection finished: email and Google enabled, existing profile/session system retained. Password confirmation, error handling and session repair not implemented yet.
- Stage 3 inspection finished: PDF line flattening, silent truncation, missing source-boundary contract and title-based merging identified. Repairs not started; PDF/direct-text extraction NOT TESTED.
- Continue Stage 1 first: diagnose/handle invalid AI presentation segments and complete safe live tests before proceeding to Stage 2, then Stage 3. Do not report the three-stage task complete.

## Previously completed — preserve, do not repeat
- Startup light/dark supplied artwork, 2.3-second duration and existing `/auth` transition.
- Owner AI summary editor, existing-key Gemini access, owner authorization and nine prior summary-integrity tests.
- Owner smart breadcrumb, legacy book-upload flow, owner-managed onboarding tour, official logo and referral wording.
- Lesson-content error propagation and owner lesson reads; student navigation and permissions remain unchanged.
- Existing data baseline observed before edits: 6 auth users/profiles, 725 lessons/content rows, 141 units, 133 curriculum drafts and 4 AI keys.
