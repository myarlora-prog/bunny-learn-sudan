<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the primary mobile navigation limited to four routes: curriculum, quizzes, streak, and profile, because these are the product's fixed top-level destinations.
- Edit existing lesson explanations through the owner-only revision RPC; render owner-authored rich text through the shared sanitizer to preserve history and prevent unsafe markup.
- Subject exam authoring uses the existing subject_exams records and RLS; student exams read published rows instead of generating replacements at runtime.
- Wrap shared owner-session authorization in createServerOnlyFn so session utilities cannot enter the browser bundle.
- Lesson reads must propagate errors from every content query before returning data, preventing failed reads from overwriting the offline cache with empty content.

- Lesson-content read access (can_access_lesson) checks has_owner_role, not the gate-dependent is_admin, because the student UI unlocks lessons for owners by role; owner writes stay behind is_admin.
- Summary AI returns a presentation plan validated against exact source text; render only verified original slices and revalidate before approval to prevent model-authored additions or duplication.
