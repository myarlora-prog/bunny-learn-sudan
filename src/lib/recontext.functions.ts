import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Json } from "@/integrations/supabase/types";
import { aiCompleteGemini } from "@/lib/gemini.server";
import { requireOwnerAccess } from "@/lib/owner-security.functions";
import {
  balanceQuizAnswers,
  extractRecontextSource,
  mergeFlashcards,
  mergeQuiz,
  sanitizeFlashcards,
  sanitizeQuiz,
  sanitizeRecontextContent,
  selectSourceDraft,
  validateFlashcards,
  validateQuiz,
  validateRecontextContent,
  type RecontextContent,
  type RecontextDraft,
  type RecontextFlashcard,
  type RecontextQuiz,
} from "@/lib/recontext";

type Context = { supabase: SupabaseClient<Database>; userId: string };
type LessonRow = { id: string; title: string; unit_id: string };
type UnitRow = { id: string; title: string; subject_id: string; created_at: string };

function parseJson(raw: string): unknown {
  return JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
}

async function complete(system: string, source: string): Promise<unknown> {
  const result = await aiCompleteGemini({
    json: true,
    messages: [{ role: "system", content: system }, { role: "user", content: source }],
  });
  if (!result.ok) throw new Error(result.error ?? "تعذر الاتصال بـ Gemini");
  try { return parseJson(result.content); }
  catch { throw new Error("رد Gemini غير صالح؛ لم يتغير المحتوى الأصلي"); }
}

async function resolveLesson(context: Context, lessonId: string) {
  const { data: lesson, error: lessonError } = await context.supabase.from("lessons").select("id,title,unit_id").eq("id", lessonId).single();
  if (lessonError || !lesson) throw new Error("الدرس غير موجود");
  const { data: unit, error: unitError } = await context.supabase.from("units").select("id,title,subject_id,created_at").eq("id", lesson.unit_id).single();
  if (unitError || !unit) throw new Error("الوحدة غير موجودة");
  const { data: subject, error: subjectError } = await context.supabase.from("subjects").select("id,name").eq("id", unit.subject_id).single();
  if (subjectError || !subject) throw new Error("المادة غير موجودة");
  const { data: drafts, error: draftsError } = await context.supabase
    .from("curriculum_drafts")
    .select("id,source_name,source_text,content,published_at,created_at")
    .eq("subject_id", subject.id)
    .eq("status", "published");
  if (draftsError) throw new Error("تعذر قراءة مصادر الكتاب المحفوظة");
  const draft = selectSourceDraft((drafts ?? []) as RecontextDraft[], unit.title, unit.created_at, lesson.title);
  const source = draft ? extractRecontextSource(draft, unit.title, lesson.title) : "";
  if (!draft || source.trim().length < 40) throw new Error(`لا يوجد نص كتاب أصلي محفوظ لدرس «${lesson.title}»؛ لم يتغير المحتوى`);
  return { lesson, unit, subject, draft, source };
}

function grounding(subject: string, unit: string, lesson: string, source: string): string {
  return `المادة: ${subject}\nالوحدة: ${unit}\nالدرس: ${lesson}\n\nالنص الأصلي المحفوظ من الكتاب:\n${source.slice(0, 120000)}`;
}

const GROUND_RULES = [
  "مصدرك الوحيد هو النص الأصلي المحفوظ من الكتاب المرفق. ممنوع استخدام الشرح أو الملخص أو البطاقات أو الأسئلة الحالية كمصدر.",
  "لا تضف معلومة أو مثالًا أو قانونًا أو تاريخًا من خارج النص، ولا تحذف المعلومات الأساسية ولا تخمّن النص غير الواضح.",
  "أعد JSON صالحًا فقط دون Markdown أو شرح خارج JSON.",
].join("\n");

export const getRecontextSubject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { subjectId: string }) => input)
  .handler(async ({ data, context }) => {
    await requireOwnerAccess(context);
    const { data: subject, error: subjectError } = await context.supabase.from("subjects").select("id,name").eq("id", data.subjectId).single();
    if (subjectError || !subject) throw new Error("المادة غير موجودة");
    const { data: units, error: unitsError } = await context.supabase.from("units").select("id,title,subject_id,created_at,sort_order").eq("subject_id", data.subjectId).order("sort_order");
    if (unitsError) throw unitsError;
    const unitIds = (units ?? []).map((unit) => unit.id);
    const { data: lessons, error: lessonsError } = unitIds.length
      ? await context.supabase.from("lessons").select("id,title,unit_id,sort_order,duration_minutes").in("unit_id", unitIds).order("sort_order")
      : { data: [], error: null };
    if (lessonsError) throw lessonsError;
    const lessonIds = (lessons ?? []).map((lesson) => lesson.id);
    const [{ data: contentRows, error: contentError }, { data: draftRows, error: draftsError }] = await Promise.all([
      lessonIds.length ? context.supabase.from("lesson_content").select("*").in("lesson_id", lessonIds) : Promise.resolve({ data: [], error: null }),
      context.supabase.from("curriculum_drafts").select("id,source_name,source_text,content,published_at,created_at").eq("subject_id", data.subjectId).eq("status", "published"),
    ]);
    if (contentError) throw contentError;
    if (draftsError) throw draftsError;
    const drafts = (draftRows ?? []) as RecontextDraft[];
    const unitOrder = new Map((units ?? []).map((unit, index) => [unit.id, index]));
    return {
      subject,
      lessons: (lessons ?? []).slice().sort((a, b) => (unitOrder.get(a.unit_id)! - unitOrder.get(b.unit_id)!) || a.sort_order - b.sort_order).map((lesson) => {
        const unit = (units ?? []).find((item) => item.id === lesson.unit_id)!;
        const draft = selectSourceDraft(drafts, unit.title, unit.created_at, lesson.title);
        const source = draft ? extractRecontextSource(draft, unit.title, lesson.title) : "";
        const content = (contentRows ?? []).find((row) => row.lesson_id === lesson.id);
        return {
          ...lesson,
          unitTitle: unit.title,
          sourceName: draft?.source_name ?? "",
          sourceAvailable: source.trim().length >= 40,
          sourcePreview: source.slice(0, 3000),
          content: sanitizeRecontextContent({ ...content, duration_minutes: lesson.duration_minutes }),
        };
      }),
    };
  });

export const generateRecontextLesson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { lessonId: string; stage: "content" | "flashcards" | "quiz"; flashcards?: RecontextFlashcard[]; quiz?: RecontextQuiz[] }) => input)
  .handler(async ({ data, context }) => {
    await requireOwnerAccess(context);
    const { lesson, unit, subject, source } = await resolveLesson(context, data.lessonId);
    const grounded = grounding(subject.name, unit.title, lesson.title, source);

    if (data.stage === "content") {
      const value = await complete(`${GROUND_RULES}\nأعد صياغة الدرس تعليميًا مع شرح شامل ومنظم وملخص مستقل وخمس نقاط واضحة على الأقل ومصطلحات ومادة مراجعة. لا تغيّر عنوان الدرس.\nالشكل: {"explanation":"string","summary":"string","key_points":["string"],"key_terms":[{"term":"string","meaning":"string"}],"review_material":"string","duration_minutes":20}`, grounded);
      const content = sanitizeRecontextContent(value);
      validateRecontextContent(content);
      return { stage: "content" as const, content };
    }

    if (data.stage === "flashcards") {
      let cards = mergeFlashcards(sanitizeFlashcards(data.flashcards ?? []));
      if (cards.length < 15) {
        const value = await complete(`${GROUND_RULES}\nأنشئ 15 بطاقة تعليمية مفيدة وغير مكررة من الدرس. front سؤال واضح وback إجابة دقيقة مختصرة. لا تستخدم صياغات شكلية لاستكمال العدد.\nالشكل: {"flashcards":[{"front":"string","back":"string"}]}`, grounded);
        cards = mergeFlashcards(cards, sanitizeFlashcards(value));
      }
      if (cards.length < 15) {
        const missing = 15 - cards.length;
        const value = await complete(`${GROUND_RULES}\nأنشئ ${missing} بطاقات جديدة فقط لاستكمال النقص، دون تكرار هذه الأسئلة:\n${cards.map((card) => `- ${card.front}`).join("\n")}\nالشكل: {"flashcards":[{"front":"string","back":"string"}]}`, grounded);
        cards = mergeFlashcards(cards, sanitizeFlashcards(value));
      }
      cards = cards.slice(0, 15);
      validateFlashcards(cards);
      return { stage: "flashcards" as const, flashcards: cards };
    }

    let quiz = mergeQuiz(sanitizeQuiz(data.quiz ?? []));
    if (quiz.length < 15) {
      const value = await complete(`${GROUND_RULES}\nأنشئ 15 سؤال اختيار من متعدد غير مكرر من الدرس. لكل سؤال أربعة خيارات مختلفة وإجابة صحيحة واحدة وشرح موجز. لا تجعل مواضع الإجابات بنمط ثابت.\nالشكل: {"quiz":[{"question":"string","options":["أ","ب","ج","د"],"correct_index":0,"explanation":"string"}]}`, grounded);
      quiz = mergeQuiz(quiz, sanitizeQuiz(value));
    }
    if (quiz.length < 15) {
      const missing = 15 - quiz.length;
      const value = await complete(`${GROUND_RULES}\nأنشئ ${missing} أسئلة جديدة فقط لاستكمال النقص، بأربعة خيارات وشرح لكل سؤال، دون تكرار:\n${quiz.map((question) => `- ${question.question}`).join("\n")}\nالشكل: {"quiz":[{"question":"string","options":["أ","ب","ج","د"],"correct_index":0,"explanation":"string"}]}`, grounded);
      quiz = mergeQuiz(quiz, sanitizeQuiz(value));
    }
    quiz = balanceQuizAnswers(quiz.slice(0, 15));
    validateQuiz(quiz);
    return { stage: "quiz" as const, quiz };
  });

export const applyRecontextLesson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { lessonId: string; content: RecontextContent; flashcards: RecontextFlashcard[]; quiz: RecontextQuiz[] }) => input)
  .handler(async ({ data, context }) => {
    await requireOwnerAccess(context);
    const content = sanitizeRecontextContent(data.content);
    const flashcards = sanitizeFlashcards(data.flashcards).slice(0, 15);
    const quiz = sanitizeQuiz(data.quiz).slice(0, 15);
    validateRecontextContent(content);
    validateFlashcards(flashcards);
    validateQuiz(quiz);
    const { data: saved, error } = await context.supabase.rpc("admin_apply_recontext", {
      _lesson_id: data.lessonId,
      _content: content as unknown as Json,
      _flashcards: flashcards as unknown as Json,
      _quiz: quiz as unknown as Json,
    });
    if (error) throw new Error(`تعذر الحفظ؛ بقي المحتوى الأصلي دون تغيير (${error.message})`);
    const [{ data: verified, error: verifyError }, cardsCount, quizCount] = await Promise.all([
      context.supabase.from("lesson_content").select("explanation,summary").eq("lesson_id", data.lessonId).single(),
      context.supabase.from("flashcards").select("id", { count: "exact", head: true }).eq("lesson_id", data.lessonId),
      context.supabase.from("quiz_questions").select("id", { count: "exact", head: true }).eq("lesson_id", data.lessonId),
    ]);
    if (verifyError || verified?.explanation !== content.explanation || verified.summary !== content.summary || cardsCount.count !== 15 || quizCount.count !== 15) {
      throw new Error("تم تنفيذ الحفظ لكن تعذر التحقق الكامل منه؛ راجع النسخة الاحتياطية قبل إعادة المحاولة");
    }
    return { ok: true as const, backupId: (saved as { backup_id?: string } | null)?.backup_id ?? "", flashcards: cardsCount.count, questions: quizCount.count };
  });
