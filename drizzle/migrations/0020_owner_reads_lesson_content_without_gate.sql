CREATE OR REPLACE FUNCTION public.can_access_lesson(_lesson_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT public.has_owner_role() OR EXISTS (
    SELECT 1 FROM public.lessons l
    JOIN public.units u ON u.id = l.unit_id
    JOIN public.subjects s ON s.id = u.subject_id
    JOIN public.profiles p ON p.id = auth.uid()
    WHERE l.id = _lesson_id AND l.published AND p.grade_id IS NOT NULL AND s.grade_id = p.grade_id
      AND (l.free_access OR public.has_active_super(auth.uid()))
  );
$function$;