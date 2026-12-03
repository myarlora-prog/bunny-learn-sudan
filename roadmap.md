# Nawabig scoped completion

## Current request — owner security, splash, grounded AI and exams
- [x] Audit current owner authorization, curriculum/progress relations, existing AI tools and exam management.
- [x] Add account-bound owner password and recovery protection with hashed server-side verification, secure sessions and owner-only management.
- [x] Add a 2–3 second animated startup splash using the existing official logo, without delaying auth/data loading or repeating on internal navigation.
- [x] Expose «إعادة سياق المواد» in the main owner menu; generate from saved original source, preview/edit/approve, and preserve fixed IDs and all student progress.
- [x] Validate complete content plus exactly 15 distinct flashcards and 15 four-option questions per lesson; retain originals and backups on failure/cancel.
- [x] Confirm existing owner AI summary formatting supports lesson/unit/subject scope with preview, manual edit, approval and original revision retention.
- [x] Add owner unit-exam individual and subject-wide deletion with confirmation and no effects outside selected unit exams.
- [x] Add focused rule tests, verify the build, and test splash/student denial with the isolated student account.
- [ ] Run live owner credential, exam-generation/deletion and AI replacement tests only on explicitly approved isolated owner data/scope; never invoke a hidden paid fallback.
- [ ] Commit scoped changes and report PASS/FAIL/NOT TESTED, including data-preservation evidence.

## Previously completed — do not repeat
- Owner smart breadcrumb: `2f402cf`, `ba300db`.
- Legacy book-upload restoration: `b7cf5fb`.
- Owner-managed onboarding tour and mobile student flow: `cdf624a`, `c102895`, `1a2f2d1`.
- Official logo, referral wording, and welcome-screen logo clarity fixes completed afterward.
- Summary-point editor tested on «الزراعة» and original content restored; temporary backup table emptied and deprecated.
