# Nawabig scoped completion

## Active request — build and missing lesson content repair
- [x] Diagnose and minimally fix preview build errors without removing features.
- [x] Audit existing lesson data, read queries, RLS and recent changes without data writes.
- [x] Repair swallowed content-query errors and prevent failed reads replacing offline content; preserve owner protection and summary editor.
- [x] Verify old explanation, summary, flashcards and quiz in three old lessons with the isolated test student, on desktop and mobile.
- [x] Run tests and check automatic build and preview; save scoped repairs.
- Published deployment remains unverified; no deployment requested. No curriculum data or permissions were changed, so no database backup/restore was needed.

## Current request — supplied splash images and complete AI summary formatting
- [ ] Replace only the startup artwork with the supplied light/dark images; keep the 2.3-second timing and existing auth navigation.
- [ ] Add owner AI formatting for every summary point with loss checks, preview, copy, explicit approval and original revision retention.
- [ ] Test 5-, 10- and 20-point completeness, splash light/dark, preview/copy/approval and mobile rendering.
- [ ] Run focused tests, typecheck/build and save the scoped changes.
- Paused owner-security, recontext and exam feature work remains paused; no student permissions or other curriculum content are in scope.

## Previously completed — do not repeat
- Owner smart breadcrumb: `2f402cf`, `ba300db`.
- Legacy book-upload restoration: `b7cf5fb`.
- Owner-managed onboarding tour and mobile student flow: `cdf624a`, `c102895`, `1a2f2d1`.
- Official logo, referral wording, and welcome-screen logo clarity fixes completed afterward.
- Summary-point editor tested on «الزراعة» and original content restored; temporary backup table emptied and deprecated.
