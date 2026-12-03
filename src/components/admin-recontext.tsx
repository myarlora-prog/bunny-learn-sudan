import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, RefreshCw, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { AdminContentPicker } from "@/components/admin-content-picker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/app-shell";
import { applyRecontextLesson, generateRecontextLesson, getRecontextSubject } from "@/lib/recontext.functions";
import type { RecontextContent, RecontextFlashcard, RecontextQuiz } from "@/lib/recontext";

type LessonInfo = {
  id: string;
  title: string;
  unit_id: string;
  unitTitle: string;
  sourceName: string;
  sourceAvailable: boolean;
  sourcePreview: string;
  content: RecontextContent;
};

type SubjectData = { subject: { id: string; name: string }; lessons: LessonInfo[] };
type Result = {
  lesson: LessonInfo;
  content: RecontextContent;
  flashcards: RecontextFlashcard[];
  quiz: RecontextQuiz[];
  status: "waiting" | "generating" | "ready" | "saving" | "saved" | "failed" | "rejected";
  error: string;
};

const field = "w-full rounded-xl border border-border bg-background p-2.5 text-sm leading-relaxed";
const blankContent: RecontextContent = { explanation: "", summary: "", key_points: [], key_terms: [], review_material: "", duration_minutes: 20 };

export function AdminRecontext({ onExit }: { onExit: () => void }) {
  return <AdminContentPicker onExit={onExit}>{(selection) => selection[2] ? <RecontextSubject key={selection[2].id} subjectId={selection[2].id} /> : null}</AdminContentPicker>;
}

function RecontextSubject({ subjectId }: { subjectId: string }) {
  const queryClient = useQueryClient();
  const loadSubject = useServerFn(getRecontextSubject);
  const generate = useServerFn(generateRecontextLesson);
  const apply = useServerFn(applyRecontextLesson);
  const [scope, setScope] = useState<"lesson" | "unit" | "subject">("subject");
  const [unitId, setUnitId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const subject = useQuery<SubjectData>({ queryKey: ["recontext-subject", subjectId], queryFn: () => loadSubject({ data: { subjectId } }) as Promise<SubjectData> });
  const lessons = subject.data?.lessons ?? [];
  const units = [...new Map(lessons.map((lesson) => [lesson.unit_id, lesson.unitTitle])).entries()];
  const targets = scope === "subject" ? lessons : scope === "unit" ? lessons.filter((lesson) => lesson.unit_id === unitId) : lessons.filter((lesson) => lesson.id === lessonId);

  const patchAt = (out: Result[], index: number, patch: Partial<Result>) => {
    out[index] = { ...out[index]!, ...patch };
    setResults([...out]);
  };

  const run = async () => {
    if (!targets.length) { toast.error("اختر درسًا أو وحدة أو مادة تحتوي على دروس"); return; }
    setBusy(true);
    const out: Result[] = targets.map((lesson) => ({ lesson, content: blankContent, flashcards: [], quiz: [], status: "waiting", error: "" }));
    setResults(out);
    for (let index = 0; index < out.length; index++) {
      const lesson = out[index]!.lesson;
      if (!lesson.sourceAvailable) { patchAt(out, index, { status: "failed", error: "لا يوجد نص كتاب أصلي مرتبط بهذا الدرس؛ لم يتغير محتواه" }); continue; }
      patchAt(out, index, { status: "generating", error: "" });
      try {
        for (const stage of ["content", "flashcards", "quiz"] as const) {
          setProgress(`الدرس ${index + 1} من ${out.length}: ${lesson.title} · ${stage === "content" ? "الشرح والملخص" : stage === "flashcards" ? "15 بطاقة" : "15 سؤالًا"}`);
          const generated = await generate({ data: { lessonId: lesson.id, stage, flashcards: out[index]!.flashcards, quiz: out[index]!.quiz } });
          if (generated.stage === "content") out[index]!.content = generated.content;
          if (generated.stage === "flashcards") out[index]!.flashcards = generated.flashcards;
          if (generated.stage === "quiz") out[index]!.quiz = generated.quiz;
          setResults([...out]);
        }
        patchAt(out, index, { status: "ready" });
      } catch (error) {
        patchAt(out, index, { status: "failed", error: error instanceof Error ? error.message : "تعطل التوليد" });
      }
    }
    setBusy(false); setProgress("");
    toast.success("اكتملت المعالجة الممكنة؛ راجع النتائج قبل اعتمادها");
  };

  const approve = async (index: number) => {
    const result = results[index];
    if (!result || result.status !== "ready") return;
    setResults((old) => old.map((item, i) => i === index ? { ...item, status: "saving", error: "" } : item));
    try {
      await apply({ data: { lessonId: result.lesson.id, content: result.content, flashcards: result.flashcards, quiz: result.quiz } });
      setResults((old) => old.map((item, i) => i === index ? { ...item, status: "saved", error: "" } : item));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["lesson", result.lesson.id] }),
        queryClient.invalidateQueries({ queryKey: ["recontext-subject", subjectId] }),
        queryClient.invalidateQueries({ queryKey: ["format-lessons", subjectId] }),
      ]);
      toast.success(`اعتُمد «${result.lesson.title}» مع الاحتفاظ بنسخة احتياطية`);
    } catch (error) {
      setResults((old) => old.map((item, i) => i === index ? { ...item, status: "ready", error: error instanceof Error ? error.message : "تعذر الحفظ" } : item));
    }
  };

  const approveAll = async () => {
    setBusy(true);
    for (let index = 0; index < results.length; index++) if (results[index]?.status === "ready") await approve(index);
    setBusy(false);
  };

  const updateContent = (index: number, patch: Partial<RecontextContent>) => setResults((old) => old.map((result, i) => i === index ? { ...result, content: { ...result.content, ...patch } } : result));
  const updateCard = (resultIndex: number, cardIndex: number, patch: Partial<RecontextFlashcard>) => setResults((old) => old.map((result, i) => i === resultIndex ? { ...result, flashcards: result.flashcards.map((card, j) => j === cardIndex ? { ...card, ...patch } : card) } : result));
  const updateQuiz = (resultIndex: number, quizIndex: number, patch: Partial<RecontextQuiz>) => setResults((old) => old.map((result, i) => i === resultIndex ? { ...result, quiz: result.quiz.map((question, j) => j === quizIndex ? { ...question, ...patch } : question) } : result));

  if (subject.isLoading) return <Loader2 className="mx-auto my-8 animate-spin text-primary" />;
  if (subject.isError) return <p className="text-sm text-destructive">تعذر تحميل المادة أو مصادرها الأصلية.</p>;
  return <div className="flex flex-col gap-4">
    <Card><h2 className="text-lg">{subject.data?.subject.name}</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">تُقرأ النصوص الأصلية المحفوظة فقط. المعاينة والتعديل يسبقان الاعتماد، ولا تتغير معرفات الوحدات أو الدروس أو تقدم الطلاب.</p></Card>
    <div className="flex flex-wrap gap-2">{(["lesson", "unit", "subject"] as const).map((value) => <Button key={value} variant={scope === value ? "default" : "outline"} disabled={busy} onClick={() => { setScope(value); setResults([]); }}>{value === "lesson" ? "درس" : value === "unit" ? "وحدة" : "المادة كاملة"}</Button>)}</div>
    {scope !== "subject" && <select aria-label="وحدة إعادة السياق" value={unitId} disabled={busy} onChange={(event) => { setUnitId(event.target.value); setLessonId(""); setResults([]); }} className={field}><option value="">اختر الوحدة</option>{units.map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select>}
    {scope === "lesson" && unitId && <select aria-label="درس إعادة السياق" value={lessonId} disabled={busy} onChange={(event) => { setLessonId(event.target.value); setResults([]); }} className={field}><option value="">اختر الدرس</option>{lessons.filter((lesson) => lesson.unit_id === unitId).map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}</select>}
    {targets.length > 0 && <Card className="flex flex-col gap-2"><h3 className="text-sm">مراجعة المحتوى قبل البدء · {targets.length} درسًا</h3>{targets.map((lesson) => <details key={lesson.id} className="border-b border-border py-2 last:border-0"><summary className="cursor-pointer text-xs font-bold">{lesson.unitTitle} · {lesson.title} · {lesson.sourceAvailable ? "المصدر متاح" : "لا يوجد مصدر"}</summary><p className="mt-2 text-[11px] text-muted-foreground">{lesson.sourceName || "لا يوجد كتاب مرتبط"}</p><pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-background p-3 text-xs leading-relaxed">{lesson.sourcePreview || "لا يوجد نص أصلي متاح."}</pre><details className="mt-2"><summary className="cursor-pointer text-xs text-primary">المحتوى الحالي</summary><p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed">{lesson.content.explanation || "لا يوجد شرح حالي"}</p></details></details>)}</Card>}
    <Button disabled={busy || !targets.length} onClick={() => void run()}>{busy ? <Loader2 className="animate-spin" /> : <Sparkles />}إعادة صياغة المادة</Button>
    {progress && <p role="status" className="text-sm text-primary">{progress}</p>}
    {results.some((result) => result.status === "ready") && !busy && <Button variant="outline" onClick={() => void approveAll()}><Check />اعتماد وحفظ كل النتائج الجاهزة</Button>}
    {results.map((result, resultIndex) => <section key={result.lesson.id} className="surface-card flex flex-col gap-3 p-4">
      <div><h3 className="text-sm">{result.lesson.unitTitle} · {result.lesson.title}</h3><p className="mt-1 text-[11px] text-muted-foreground">{result.status === "ready" ? "جاهز للمراجعة" : result.status === "saved" ? "تم الاعتماد والتحقق من الحفظ" : result.status === "generating" ? "جارٍ التوليد" : result.status === "failed" ? "تعطل دون تغيير الأصل" : result.status === "rejected" ? "أُلغيت دون حفظ" : result.status === "saving" ? "جارٍ الحفظ" : "في الانتظار"}</p></div>
      {result.error && <p role="alert" className="text-xs text-destructive">{result.error}</p>}
      {(result.status === "ready" || result.status === "saving" || result.status === "saved") && <>
        <details open={result.status === "ready"}><summary className="cursor-pointer text-sm font-bold text-primary">الشرح والملخص المعاد صياغتهما</summary><div className="mt-3 flex flex-col gap-3"><label className="text-xs font-bold">الشرح<textarea aria-label={`شرح ${result.lesson.title}`} value={result.content.explanation} onChange={(event) => updateContent(resultIndex, { explanation: event.target.value })} className={`${field} mt-2 min-h-72`} /></label><label className="text-xs font-bold">الملخص<textarea aria-label={`ملخص ${result.lesson.title}`} value={result.content.summary} onChange={(event) => updateContent(resultIndex, { summary: event.target.value })} className={`${field} mt-2 min-h-36`} /></label><label className="text-xs font-bold">نقاط الملخص — نقطة في كل سطر<textarea aria-label={`نقاط ${result.lesson.title}`} value={result.content.key_points.join("\n")} onChange={(event) => updateContent(resultIndex, { key_points: event.target.value.split("\n") })} className={`${field} mt-2 min-h-36`} /></label><label className="text-xs font-bold">مادة المراجعة<textarea aria-label={`مراجعة ${result.lesson.title}`} value={result.content.review_material} onChange={(event) => updateContent(resultIndex, { review_material: event.target.value })} className={`${field} mt-2 min-h-28`} /></label></div></details>
        <details><summary className="cursor-pointer text-sm font-bold text-primary">البطاقات الـ15</summary><div className="mt-3 flex flex-col gap-3">{result.flashcards.map((card, cardIndex) => <Card key={cardIndex}><p className="mb-2 text-xs font-bold">البطاقة {cardIndex + 1}</p><input aria-label={`سؤال البطاقة ${cardIndex + 1}`} value={card.front} onChange={(event) => updateCard(resultIndex, cardIndex, { front: event.target.value })} className={field} /><textarea aria-label={`جواب البطاقة ${cardIndex + 1}`} value={card.back} onChange={(event) => updateCard(resultIndex, cardIndex, { back: event.target.value })} className={`${field} mt-2`} /></Card>)}</div></details>
        <details><summary className="cursor-pointer text-sm font-bold text-primary">أسئلة الاختبار الـ15 والإجابات الصحيحة</summary><div className="mt-3 flex flex-col gap-3">{result.quiz.map((question, quizIndex) => <Card key={quizIndex}><p className="mb-2 text-xs font-bold">السؤال {quizIndex + 1}</p><textarea aria-label={`نص سؤال السياق ${quizIndex + 1}`} value={question.question} onChange={(event) => updateQuiz(resultIndex, quizIndex, { question: event.target.value })} className={field} /><div className="mt-2 flex flex-col gap-2">{question.options.map((option, optionIndex) => <label key={optionIndex} className="flex items-center gap-2"><input type="radio" name={`recontext-${result.lesson.id}-${quizIndex}`} aria-label={`الإجابة الصحيحة لسؤال السياق ${quizIndex + 1} خيار ${optionIndex + 1}`} checked={question.correct_index === optionIndex} onChange={() => updateQuiz(resultIndex, quizIndex, { correct_index: optionIndex })} /><input aria-label={`سؤال السياق ${quizIndex + 1} خيار ${optionIndex + 1}`} value={option} onChange={(event) => updateQuiz(resultIndex, quizIndex, { options: question.options.map((old, i) => i === optionIndex ? event.target.value : old) })} className={field} /></label>)}</div><textarea aria-label={`شرح سؤال السياق ${quizIndex + 1}`} value={question.explanation} onChange={(event) => updateQuiz(resultIndex, quizIndex, { explanation: event.target.value })} className={`${field} mt-2`} /></Card>)}</div></details>
      </>}
      {result.status === "ready" && <div className="flex gap-2"><Button disabled={busy} onClick={() => void approve(resultIndex)}><Check />اعتماد وحفظ</Button><Button variant="outline" disabled={busy} onClick={() => setResults((old) => old.map((item, i) => i === resultIndex ? { ...item, status: "rejected" } : item))}><X />إلغاء</Button></div>}
      {result.status === "saved" && <p className="text-xs text-success">حُفظت نسخة احتياطية، وبقيت معرفات الدرس والوحدة وسجلات التقدم دون إعادة إنشاء.</p>}
    </section>)}
    {results.some((result) => result.status === "failed") && !busy && <Button variant="outline" onClick={() => void run()}><RefreshCw />إعادة العملية على النطاق المحدد</Button>}
  </div>;
}
