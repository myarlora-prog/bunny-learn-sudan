import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle, FontFamily, FontSize } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import TextAlign from "@tiptap/extension-text-align";
import { Bold, Italic, Underline, AlignRight, AlignCenter, AlignLeft, AlignJustify, Save, Loader2, Plus, Trash2, Sparkles, Copy, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { loadSubjectLessons, type SubjectLesson } from "@/lib/subject-content";
import { explanationHtml, sanitizeHtml } from "@/lib/sanitize-html";
import { fromPoints, summaryFormattingComplete, toPoints } from "@/lib/summary-points";
import { summaryText } from "@/lib/summary-format";
import { formatLessonSummary } from "@/lib/format.functions";
import { AdminContentPicker } from "@/components/admin-content-picker";
import { Button } from "@/components/ui/button";

export function AdminSummaryEditor({ onExit }: { onExit: () => void }) {
  return <AdminContentPicker onExit={onExit}>{(s) => s[2] ? <Scope key={s[2].id} subjectId={s[2].id} subject={s[2].name ?? ""} /> : null}</AdminContentPicker>;
}

function Scope({ subjectId, subject }: { subjectId: string; subject: string }) {
  const [scope, setScope] = useState<"lesson" | "unit" | "subject">("lesson");
  const [unitId, setUnitId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [active, setActive] = useState<Editor | null>(null);
  const lessons = useQuery({ queryKey: ["format-lessons", subjectId], queryFn: () => loadSubjectLessons(subjectId, false) });
  if (lessons.isLoading) return <Loader2 className="mx-auto animate-spin text-primary" />;
  if (lessons.isError) return <p className="text-destructive">تعذر تحميل دروس المادة</p>;
  const all = lessons.data ?? [];
  const units = [...new Map(all.map((l) => [l.unitId, l.unitTitle])).entries()];
  const shown = scope === "subject" ? all : scope === "unit" ? all.filter((l) => l.unitId === unitId) : all.filter((l) => l.id === lessonId);
  return <div className="flex flex-col gap-3">
    <h3>{subject}</h3>
    <div className="flex flex-wrap gap-2">
      {([["lesson", "ملخص درس"], ["unit", "ملخص وحدة"], ["subject", "ملخص المادة كاملة"]] as const).map(([v, l]) =>
        <Button key={v} variant={scope === v ? "default" : "outline"} onClick={() => setScope(v)}>{l}</Button>)}
    </div>
    {scope !== "subject" && <select aria-label="الوحدة" value={unitId} onChange={(e) => { setUnitId(e.target.value); setLessonId(""); }} className="rounded-lg border border-border bg-card p-2">
      <option value="">اختر الوحدة</option>{units.map(([id, t]) => <option key={id} value={id}>{t}</option>)}
    </select>}
    {scope === "lesson" && unitId && <select aria-label="الدرس" value={lessonId} onChange={(e) => setLessonId(e.target.value)} className="rounded-lg border border-border bg-card p-2">
      <option value="">اختر الدرس</option>{all.filter((l) => l.unitId === unitId).map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
    </select>}
    {shown.length > 0 && <Toolbar editor={active} />}
    {shown.map((l) => <LessonPoints key={l.id} lesson={l} subjectId={subjectId} onFocus={setActive} />)}
  </div>;
}

const FONTS = [["", "الخط الافتراضي"], ["Tajawal", "Tajawal"], ["Cairo", "Cairo"], ["Amiri", "Amiri"], ["serif", "Serif"]] as const;
const SIZES = ["", "12px", "14px", "16px", "18px", "20px", "24px"];
const COLORS = [["var(--primary)", "bg-primary", "أزرق"], ["var(--warning)", "bg-warning", "ذهبي"], ["var(--success)", "bg-success", "أخضر"], ["var(--destructive)", "bg-destructive", "أحمر"], ["var(--foreground)", "bg-foreground", "افتراضي"]] as const;

function Toolbar({ editor }: { editor: Editor | null }) {
  const keep = (e: React.MouseEvent) => e.preventDefault();
  const off = !editor;
  const btn = (label: string, Icon: typeof Bold, run: (e: Editor) => void) =>
    <Button key={label} variant="ghost" size="icon" title={label} aria-label={label} disabled={off} onMouseDown={keep} onClick={() => editor && run(editor)}><Icon /></Button>;
  return <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-2" aria-label="أدوات تنسيق النقطة المحددة">
    {off && <p className="w-full text-xs text-muted-foreground">اضغط داخل أي نقطة ثم اختر التنسيق؛ يُطبق على النقطة المحددة فقط.</p>}
    {btn("خط عريض", Bold, (e) => e.chain().focus().toggleBold().run())}
    {btn("خط مائل", Italic, (e) => e.chain().focus().toggleItalic().run())}
    {btn("تسطير", Underline, (e) => e.chain().focus().toggleUnderline().run())}
    {btn("محاذاة لليمين", AlignRight, (e) => e.chain().focus().setTextAlign("right").run())}
    {btn("توسيط", AlignCenter, (e) => e.chain().focus().setTextAlign("center").run())}
    {btn("محاذاة لليسار", AlignLeft, (e) => e.chain().focus().setTextAlign("left").run())}
    {btn("ضبط", AlignJustify, (e) => e.chain().focus().setTextAlign("justify").run())}
    <select aria-label="الخط" disabled={off} className="rounded-md border border-border bg-card p-1.5 text-xs" value="" onChange={(ev) => { const v = ev.target.value; if (!editor) return; if (v === "default") editor.chain().focus().unsetFontFamily().run(); else if (v) editor.chain().focus().setFontFamily(v).run(); }}>
      <option value="">نوع الخط</option>{FONTS.map(([v, l]) => <option key={l} value={v || "default"}>{l}</option>)}
    </select>
    <select aria-label="حجم الخط" disabled={off} className="rounded-md border border-border bg-card p-1.5 text-xs" value="" onChange={(ev) => { const v = ev.target.value; if (!editor) return; if (v === "default") editor.chain().focus().unsetFontSize().run(); else if (v) editor.chain().focus().setFontSize(v).run(); }}>
      <option value="">حجم الخط</option>{SIZES.map((s) => <option key={s || "d"} value={s || "default"}>{s || "افتراضي"}</option>)}
    </select>
    {COLORS.map(([v, cls, l]) => <Button key={l} size="icon" variant="ghost" title={`لون ${l}`} aria-label={`لون ${l}`} disabled={off} onMouseDown={keep} onClick={() => editor?.chain().focus().setColor(v).run()}><span className={`size-4 rounded-full border border-border ${cls}`} /></Button>)}
  </div>;
}

function LessonPoints({ lesson, subjectId, onFocus }: { lesson: SubjectLesson; subjectId: string; onFocus: (e: Editor) => void }) {
  const cache = useQueryClient();
  const formatSummary = useServerFn(formatLessonSummary);
  const initial = toPoints(lesson.keyPoints, lesson.summary);
  const [ids, setIds] = useState(() => initial.points.map((_, i) => `p${i}`));
  const values = useRef<Record<string, string>>(Object.fromEntries(initial.points.map((p, i) => [`p${i}`, explanationHtml(p)])));
  const formattedSource = useRef<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [formatting, setFormatting] = useState(false);
  const [progress, setProgress] = useState("");
  const [formatted, setFormatted] = useState<string[] | null>(null);
  const currentPoints = () => ids.map((id) => sanitizeHtml(values.current[id] ?? ""));
  const invalidatePreview = () => { formattedSource.current = []; setFormatted(null); };

  const persist = async (pts: string[]) => {
    const { keyPoints, summary } = fromPoints(pts, initial.hasSummary);
    const { error } = await supabase.rpc("admin_save_lesson_points", { _lesson_id: lesson.id, _key_points: keyPoints, _summary: summary });
    if (error) throw error;
    const { data, error: re } = await supabase.from("lesson_content").select("key_points,summary").eq("lesson_id", lesson.id).single();
    if (re || JSON.stringify(data.key_points) !== JSON.stringify(keyPoints) || data.summary !== summary) throw new Error("لم يُتحقق من الحفظ");
    await Promise.all([["lesson", lesson.id], ["format-lessons", subjectId]].map((queryKey) => cache.invalidateQueries({ queryKey })));
    return keyPoints.length + (summary ? 1 : 0);
  };
  const save = async () => {
    invalidatePreview();
    setSaving(true);
    try {
      const count = await persist(ids.map((id) => sanitizeHtml(values.current[id] ?? "")));
      toast.success(`تم حفظ ${count} نقطة في «${lesson.title}»`);
    } catch (e) { toast.error(`تعذر الحفظ: ${e instanceof Error ? e.message : ""}`); }
    finally { setSaving(false); }
  };
  const formatAll = async () => {
    const source = currentPoints();
    if (!source.length) { toast.error("لا توجد نقاط لتنسيقها"); return; }
    if (source.some((point) => !summaryText(point))) { toast.error("توجد نقطة فارغة؛ أكملها قبل التنسيق"); return; }
    setFormatting(true); setFormatted(null); setProgress("");
    try {
      const output: string[] = [];
      for (let i = 0; i < source.length; i++) {
        setProgress(`جارٍ تنسيق النقطة ${i + 1} من ${source.length}`);
        const point = source[i];
        if (point === undefined) throw new Error("تعذر قراءة النقطة");
        const res = await formatSummary({ data: { title: "", text: point, singlePoint: true, part: i + 1, parts: source.length } });
        if (!res.ok) throw new Error(`النقطة ${i + 1}: ${res.error}`);
        const html = sanitizeHtml(res.html);
        if (!summaryFormattingComplete([point], [html])) throw new Error(`النقطة ${i + 1}: النتيجة لا تحافظ على المحتوى كاملًا؛ لم يتغير الأصل. أعد المحاولة`);
        output.push(html);
      }
      formattedSource.current = source;
      setFormatted(output);
      toast.success(`اكتمل تنسيق ${output.length} نقطة؛ الأصل لم يتغير`);
    } catch (e) { toast.error(e instanceof Error ? e.message : "تعذر تنسيق الملخص"); }
    finally { setFormatting(false); setProgress(""); }
  };
  const copyFormatted = async () => {
    if (!formatted) return;
    const text = formatted.map(summaryText).join("\n\n");
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([formatted.join("\n")], { type: "text/html" }) })]);
      } else await navigator.clipboard.writeText(text);
      toast.success("نُسخ الملخص المنسق");
    }
    catch { toast.error("تعذر النسخ"); }
  };
  const approve = async () => {
    if (!formatted || JSON.stringify(currentPoints()) !== JSON.stringify(formattedSource.current) || !summaryFormattingComplete(formattedSource.current, formatted)) { invalidatePreview(); toast.error("تغيّر الأصل أو المعاينة غير مكتملة؛ أعد التنسيق"); return; }
    setSaving(true);
    try {
      const count = await persist(formatted);
      const stamp = Date.now();
      const nextIds = formatted.map((_, i) => `a${stamp}-${i}`);
      values.current = Object.fromEntries(formatted.map((point, i) => [nextIds[i] ?? `a${stamp}-${i}`, point]));
      setIds(nextIds); setFormatted(null);
      toast.success(`تم اعتماد ${count} نقطة وحفظ الأصل في النسخ السابقة`);
    } catch (e) { toast.error(`تعذر الاعتماد: ${e instanceof Error ? e.message : ""}`); }
    finally { setSaving(false); }
  };
  return <section className="flex flex-col gap-2 rounded-lg border border-border p-3" aria-label={`ملخص ${lesson.title}`}>
    <h4 className="text-sm font-bold">{lesson.title} <span className="text-xs text-muted-foreground">· {ids.length} نقطة</span></h4>
    {ids.map((id, i) => <div key={id} className="flex items-start gap-2">
      <span className="mt-2 flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-bold text-primary">{i + 1}</span>
      <PointEditor initial={values.current[id] ?? ""} label={`النقطة ${i + 1}`} disabled={formatting || saving} onFocus={onFocus} onChange={(v) => { values.current[id] = v; invalidatePreview(); }} />
      <Button variant="ghost" size="icon" disabled={formatting || saving} aria-label={`حذف النقطة ${i + 1}`} onClick={() => { if (window.confirm("حذف هذه النقطة؟")) { invalidatePreview(); setIds((x) => x.filter((y) => y !== id)); } }}><Trash2 /></Button>
    </div>)}
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" disabled={saving || formatting} onClick={() => { invalidatePreview(); const id = `n${Date.now()}`; values.current[id] = ""; setIds((x) => [...x, id]); }}><Plus />إضافة نقطة</Button>
      <Button disabled={saving || formatting} onClick={() => void save()}>{saving && !formatting ? <Loader2 className="animate-spin" /> : <Save />}حفظ ملخص الدرس</Button>
      <Button variant="outline" disabled={saving || formatting} onClick={() => void formatAll()}>{formatting ? <Loader2 className="animate-spin" /> : <Sparkles />}تنسيق الملخص بالذكاء الاصطناعي</Button>
    </div>
    {progress && <p role="status" className="text-xs text-primary">{progress}</p>}
    {formatted && <div className="flex flex-col gap-3 rounded-xl border border-primary bg-primary-soft p-3" aria-label={`معاينة الملخص المنسق ${lesson.title}`}>
      <h5 className="text-sm font-bold">معاينة التنسيق — لم يتغير الملخص الأصلي</h5>
      {formatted.map((point, i) => <div key={i} className="flex items-start gap-2">
        <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-lg bg-background text-xs font-bold text-primary">{i + 1}</span>
        <div className="lesson-rich min-w-0 flex-1 rounded-md bg-card p-2 text-sm" dir="rtl" dangerouslySetInnerHTML={{ __html: point }} />
      </div>)}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => void copyFormatted()}><Copy />نسخ الملخص المنسق</Button>
        <Button size="sm" disabled={saving} onClick={() => void approve()}>{saving ? <Loader2 className="animate-spin" /> : <Check />}اعتماد التنسيق</Button>
        <Button size="sm" variant="outline" disabled={saving} onClick={() => setFormatted(null)}><X />إلغاء المعاينة</Button>
      </div>
    </div>}
  </section>;
}

function PointEditor({ initial, label, disabled, onFocus, onChange }: { initial: string; label: string; disabled: boolean; onFocus: (e: Editor) => void; onChange: (v: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false, content: initial,
    extensions: [StarterKit, TextStyle, FontFamily, FontSize, Color, TextAlign.configure({ types: ["heading", "paragraph"], defaultAlignment: "right" })],
    editorProps: { attributes: { class: "lesson-rich min-h-10 rounded-md border border-border bg-card p-2 text-sm outline-none focus:border-primary", dir: "rtl", "aria-label": label } },
    onFocus: ({ editor: e }) => onFocus(e),
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  });
  useEffect(() => { editor?.setEditable(!disabled); }, [editor, disabled]);
  useEffect(() => () => editor?.destroy(), [editor]);
  return <div className="min-w-0 flex-1"><EditorContent editor={editor} /></div>;
}
