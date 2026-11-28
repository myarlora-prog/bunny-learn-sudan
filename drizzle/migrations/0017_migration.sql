CREATE OR REPLACE FUNCTION public.admin_save_lesson_points(_lesson_id uuid, _key_points jsonb, _summary text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE old_points jsonb; old_summary text;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF jsonb_typeof(_key_points) <> 'array' THEN RAISE EXCEPTION 'key_points must be an array'; END IF;
  SELECT key_points, summary INTO old_points, old_summary FROM public.lesson_content WHERE lesson_id = _lesson_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Lesson content not found'; END IF;
  IF old_points IS DISTINCT FROM _key_points AND coalesce(jsonb_array_length(old_points),0) > 0 THEN
    INSERT INTO public.lesson_content_revisions(lesson_id, explanation, edited_by, field) VALUES (_lesson_id, old_points::text, auth.uid(), 'key_points');
  END IF;
  IF coalesce(old_summary,'') <> '' AND old_summary IS DISTINCT FROM _summary THEN
    INSERT INTO public.lesson_content_revisions(lesson_id, explanation, edited_by, field) VALUES (_lesson_id, old_summary, auth.uid(), 'summary');
  END IF;
  UPDATE public.lesson_content SET key_points = _key_points, summary = _summary, updated_at = now() WHERE lesson_id = _lesson_id;
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.admin_save_lesson_points(uuid, jsonb, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_lesson_points(uuid, jsonb, text) TO authenticated;