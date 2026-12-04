# Nawabig scoped completion

## Active request — build and missing lesson content repair
- [x] Diagnose and minimally fix preview build errors without removing features.
- [x] Audit existing lesson data, read queries, RLS and recent changes without data writes.
- [x] Repair swallowed content-query errors and prevent failed reads replacing offline content; preserve owner protection and summary editor.
- [x] Verify old explanation, summary, flashcards and quiz in three old lessons with the isolated test student, on desktop and mobile.
- [x] Run tests and check automatic build and preview; save scoped repairs.
- Published deployment remains unverified; no deployment requested. No curriculum data or permissions were changed, so no database backup/restore was needed.

## Current request — owner security, splash, grounded AI and exams
Paused by the user: do not resume feature work without a new request.
- [ ] Audit current owner authorization, curriculum/progress relations, existing AI tools and exam management.
- [ ] Add account-bound owner password and recovery protection with hashed server-side verification, secure sessions and owner-only management.
- [ ] Add a 2–3 second animated startup splash using the existing official logo, without delaying auth/data loading or repeating on internal navigation.
- [ ] Expose «إعادة سياق المواد» in the main owner menu; generate from saved original source, preview/edit/approve, and preserve fixed IDs and all student progress.
- [ ] Validate complete content plus exactly 15 distinct flashcards and 15 four-option questions per lesson; retain originals and backups on failure/cancel.
- [ ] Improve owner AI summary formatting at lesson/unit/subject scope with preview, manual edit, approval and original revision retention.
- [ ] Verify subject/unit exam generation from new or saved text, preview/edit/publish, and balanced answer positions.
- [ ] Add owner unit-exam individual and subject-wide deletion with confirmation and no effects outside selected unit exams.
- [ ] Add focused rule tests and verify typecheck/build and real owner/student flows with isolated test data only.
- [ ] Run live AI replacement only on a user-approved scope through the existing Gemini route; never invoke a hidden paid fallback.
- [ ] Commit scoped changes and report PASS/FAIL/NOT TESTED, including data-preservation evidence.

## Previously completed — do not repeat
- Owner smart breadcrumb: `2f402cf`, `ba300db`.
- Legacy book-upload restoration: `b7cf5fb`.
- Owner-managed onboarding tour and mobile student flow: `cdf624a`, `c102895`, `1a2f2d1`.
- Official logo, referral wording, and welcome-screen logo clarity fixes completed afterward.
- Summary-point editor tested on «الزراعة» and original content restored; temporary backup table emptied and deprecated.
