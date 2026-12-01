CREATE TABLE public.owner_security (
  user_id uuid PRIMARY KEY,
  primary_hash text NOT NULL,
  recovery_hash text NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.owner_security TO service_role;
ALTER TABLE public.owner_security ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.owner_gate_grants (
  user_id uuid PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.owner_gate_grants TO service_role;
ALTER TABLE public.owner_gate_grants ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.lesson_recontext_backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL,
  content jsonb NOT NULL,
  flashcards jsonb NOT NULL,
  quiz jsonb NOT NULL,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.lesson_recontext_backups TO service_role;
ALTER TABLE public.lesson_recontext_backups ENABLE ROW LEVEL SECURITY;
CREATE INDEX lesson_recontext_backups_lesson_created_idx ON public.lesson_recontext_backups (lesson_id, created_at desc);

CREATE OR REPLACE FUNCTION public.has_owner_role()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role((select auth.uid()), 'admin');
$$;
REVOKE ALL ON FUNCTION public.has_owner_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_owner_role() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.owner_gate_open()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.owner_gate_grants
    WHERE user_id = (select auth.uid()) AND expires_at > now()
  );
$$;
REVOKE ALL ON FUNCTION public.owner_gate_open() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_gate_open() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_owner_role() AND (
    NOT EXISTS (SELECT 1 FROM public.owner_security WHERE user_id = (select auth.uid()))
    OR public.owner_gate_open()
  );
$$;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_delete_unit_exams(_subject_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE deleted_count integer;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  DELETE FROM public.subject_exams
  WHERE subject_id = _subject_id AND unit_id IS NOT NULL;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'deleted', deleted_count, 'subject_id', _subject_id);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_delete_unit_exams(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_unit_exams(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_apply_recontext(
  _lesson_id uuid,
  _content jsonb,
  _flashcards jsonb,
  _quiz jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  old_content public.lesson_content%ROWTYPE;
  old_cards jsonb;
  old_quiz jsonb;
  card_ids uuid[];
  quiz_ids uuid[];
  item jsonb;
  option_item jsonb;
  i integer;
  correct integer;
  backup_id uuid;
  unique_count integer;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.lessons WHERE id = _lesson_id) THEN RAISE EXCEPTION 'Lesson not found'; END IF;
  IF _content IS NULL OR jsonb_typeof(_content) <> 'object' THEN RAISE EXCEPTION 'Invalid lesson content'; END IF;
  IF length(btrim(coalesce(_content->>'explanation', ''))) < 300 THEN RAISE EXCEPTION 'Incomplete explanation'; END IF;
  IF length(btrim(coalesce(_content->>'summary', ''))) < 100 THEN RAISE EXCEPTION 'Incomplete summary'; END IF;
  IF jsonb_typeof(_content->'key_points') <> 'array' OR jsonb_array_length(_content->'key_points') < 5 THEN RAISE EXCEPTION 'Incomplete key points'; END IF;
  IF length(btrim(coalesce(_content->>'review_material', ''))) < 40 THEN RAISE EXCEPTION 'Incomplete review material'; END IF;
  IF _flashcards IS NULL OR jsonb_typeof(_flashcards) <> 'array' OR jsonb_array_length(_flashcards) <> 15 THEN RAISE EXCEPTION 'Exactly 15 flashcards are required'; END IF;
  IF _quiz IS NULL OR jsonb_typeof(_quiz) <> 'array' OR jsonb_array_length(_quiz) <> 15 THEN RAISE EXCEPTION 'Exactly 15 questions are required'; END IF;

  SELECT count(DISTINCT lower(regexp_replace(btrim(value->>'front'), '^[0-9]+[.)-]?[[:space:]]*', '')))
  INTO unique_count FROM jsonb_array_elements(_flashcards);
  IF unique_count <> 15 THEN RAISE EXCEPTION 'Duplicate flashcards'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(_flashcards) LOOP
    IF jsonb_typeof(item) <> 'object' OR btrim(coalesce(item->>'front', '')) = '' OR btrim(coalesce(item->>'back', '')) = '' THEN RAISE EXCEPTION 'Invalid flashcard'; END IF;
  END LOOP;

  SELECT count(DISTINCT lower(regexp_replace(btrim(value->>'question'), '^[0-9]+[.)-]?[[:space:]]*', '')))
  INTO unique_count FROM jsonb_array_elements(_quiz);
  IF unique_count <> 15 THEN RAISE EXCEPTION 'Duplicate questions'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(_quiz) LOOP
    IF jsonb_typeof(item) <> 'object' OR btrim(coalesce(item->>'question', '')) = '' OR btrim(coalesce(item->>'explanation', '')) = '' THEN RAISE EXCEPTION 'Invalid question'; END IF;
    IF jsonb_typeof(item->'options') <> 'array' OR jsonb_array_length(item->'options') <> 4 THEN RAISE EXCEPTION 'Four options are required'; END IF;
    SELECT count(DISTINCT lower(btrim(value #>> '{}'))) INTO unique_count FROM jsonb_array_elements(item->'options');
    IF unique_count <> 4 THEN RAISE EXCEPTION 'Question options must be distinct'; END IF;
    FOR option_item IN SELECT value FROM jsonb_array_elements(item->'options') LOOP
      IF jsonb_typeof(option_item) <> 'string' OR btrim(option_item #>> '{}') = '' THEN RAISE EXCEPTION 'Invalid option'; END IF;
    END LOOP;
    IF jsonb_typeof(item->'correct_index') <> 'number' THEN RAISE EXCEPTION 'Invalid correct answer'; END IF;
    correct := (item->>'correct_index')::integer;
    IF correct < 0 OR correct > 3 THEN RAISE EXCEPTION 'Correct answer is out of range'; END IF;
  END LOOP;

  SELECT * INTO old_content FROM public.lesson_content WHERE lesson_id = _lesson_id;
  SELECT coalesce(jsonb_agg(to_jsonb(f) ORDER BY f.sort_order, f.created_at), '[]'::jsonb) INTO old_cards FROM public.flashcards f WHERE f.lesson_id = _lesson_id;
  SELECT coalesce(jsonb_agg(to_jsonb(q) ORDER BY q.sort_order, q.created_at), '[]'::jsonb) INTO old_quiz FROM public.quiz_questions q WHERE q.lesson_id = _lesson_id;
  INSERT INTO public.lesson_recontext_backups(lesson_id, content, flashcards, quiz, created_by)
  VALUES (_lesson_id, coalesce(to_jsonb(old_content), 'null'::jsonb), old_cards, old_quiz, auth.uid())
  RETURNING id INTO backup_id;

  IF old_content.lesson_id IS NULL THEN
    INSERT INTO public.lesson_content(lesson_id, explanation, key_points, summary, key_terms, review_material)
    VALUES (_lesson_id, _content->>'explanation', _content->'key_points', _content->>'summary', coalesce(_content->'key_terms', '[]'::jsonb), _content->>'review_material');
  ELSE
    IF old_content.explanation IS DISTINCT FROM _content->>'explanation' AND coalesce(old_content.explanation, '') <> '' THEN
      INSERT INTO public.lesson_content_revisions(lesson_id, explanation, edited_by, field) VALUES (_lesson_id, old_content.explanation, auth.uid(), 'explanation');
    END IF;
    IF old_content.summary IS DISTINCT FROM _content->>'summary' AND coalesce(old_content.summary, '') <> '' THEN
      INSERT INTO public.lesson_content_revisions(lesson_id, explanation, edited_by, field) VALUES (_lesson_id, old_content.summary, auth.uid(), 'summary');
    END IF;
    IF old_content.key_points IS DISTINCT FROM _content->'key_points' AND coalesce(jsonb_array_length(old_content.key_points), 0) > 0 THEN
      INSERT INTO public.lesson_content_revisions(lesson_id, explanation, edited_by, field) VALUES (_lesson_id, old_content.key_points::text, auth.uid(), 'key_points');
    END IF;
    UPDATE public.lesson_content
    SET explanation = _content->>'explanation', key_points = _content->'key_points', summary = _content->>'summary',
      key_terms = coalesce(_content->'key_terms', '[]'::jsonb), review_material = _content->>'review_material', updated_at = now()
    WHERE lesson_id = _lesson_id;
  END IF;
  UPDATE public.lessons SET duration_minutes = greatest(1, least(600, coalesce((_content->>'duration_minutes')::integer, 20))), updated_at = now() WHERE id = _lesson_id;

  SELECT array_agg(id ORDER BY sort_order, created_at) INTO card_ids FROM public.flashcards WHERE lesson_id = _lesson_id;
  IF coalesce(array_length(card_ids, 1), 0) > 15 AND EXISTS (
    SELECT 1 FROM public.flashcard_progress fp
    JOIN unnest(card_ids) WITH ORDINALITY AS old_card(id, position) ON old_card.id = fp.flashcard_id
    WHERE old_card.position > 15
  ) THEN RAISE EXCEPTION 'Cannot remove flashcards with student progress'; END IF;
  FOR i IN 1..15 LOOP
    item := _flashcards->(i - 1);
    IF i <= coalesce(array_length(card_ids, 1), 0) THEN
      UPDATE public.flashcards SET front = item->>'front', back = item->>'back', sort_order = i, updated_at = now() WHERE id = card_ids[i];
    ELSE
      INSERT INTO public.flashcards(lesson_id, front, back, sort_order) VALUES (_lesson_id, item->>'front', item->>'back', i);
    END IF;
  END LOOP;
  DELETE FROM public.flashcards WHERE id IN (SELECT id FROM unnest(card_ids) WITH ORDINALITY AS old_card(id, position) WHERE position > 15);

  SELECT array_agg(id ORDER BY sort_order, created_at) INTO quiz_ids FROM public.quiz_questions WHERE lesson_id = _lesson_id;
  FOR i IN 1..15 LOOP
    item := _quiz->(i - 1);
    IF i <= coalesce(array_length(quiz_ids, 1), 0) THEN
      UPDATE public.quiz_questions SET question = item->>'question', options = item->'options', correct_index = (item->>'correct_index')::integer,
        explanation = item->>'explanation', sort_order = i, updated_at = now() WHERE id = quiz_ids[i];
    ELSE
      INSERT INTO public.quiz_questions(lesson_id, question, options, correct_index, explanation, sort_order)
      VALUES (_lesson_id, item->>'question', item->'options', (item->>'correct_index')::integer, item->>'explanation', i);
    END IF;
  END LOOP;
  DELETE FROM public.quiz_questions WHERE id IN (SELECT id FROM unnest(quiz_ids) WITH ORDINALITY AS old_question(id, position) WHERE position > 15);

  RETURN jsonb_build_object('ok', true, 'lesson_id', _lesson_id, 'backup_id', backup_id, 'flashcards', 15, 'questions', 15);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_apply_recontext(uuid, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_apply_recontext(uuid, jsonb, jsonb, jsonb) TO authenticated, service_role;

COMMENT ON TABLE public.owner_security IS 'Owner-only salted password hashes; no direct client read or write policies.';
COMMENT ON TABLE public.owner_gate_grants IS 'Short-lived owner unlock state checked by existing administrator policies.';
COMMENT ON TABLE public.lesson_recontext_backups IS 'Pre-recontextualization snapshots; lesson and student progress IDs are never recreated.';