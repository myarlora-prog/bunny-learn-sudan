import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiComplete } from "@/lib/gemini.server";
import { requireOwnerAccess } from "@/lib/owner-security.functions";
import { renderSummaryPlan, summaryText } from "@/lib/summary-format";

type In = { title: string; text: string; part?: number; parts?: number; singlePoint?: boolean };
const validate = (input: In) => {
  if (!input || typeof input.text !== "string" || input.text.trim().length < 2) throw new Error("لا يوجد محتوى لتنسيقه");
  if (input.text.length > 200000) throw new Error("النص طويل جداً؛ قسّمه دون حذف أي محتوى");
  return { title: String(input.title ?? "").slice(0, 200), text: input.text, part: Number(input.part) || 1, parts: Number(input.parts) || 1, singlePoint: input.singlePoint === true };
};
const EXPLAIN = [
  "أنت منسق كتب مدرسية عربية. مهمتك تنسيق النص المرفق فقط، وليس تأليفه أو تلخيصه.",
  "قواعد صارمة: نسّق النص كله من أول جملة إلى آخر جملة. لا تحذف أي جملة أو معلومة أو مثال أو قانون أو تعداد، ولا تختصر، ولا تغيّر المعنى، ولا تضف معلومات. احتفظ بنفس الكلمات وبنفس الترتيب.",
  "أعد HTML فقط دون ``` ودون وسوم html/body، واستخدم: <h2> <h3> <p> <ul> <ol> <li> <strong> <table> <thead> <tbody> <tr> <th> <td>،",
  '<div class="lesson-def"> للتعريفات، <div class="lesson-law"> للقوانين، <div class="lesson-example"> للأمثلة. الإيموجي باعتدال شديد بجانب العناوين فقط.',
].join("\n");
const SUMMARY = [
  "أنت منسق ملخصات عربية. أعد JSON فقط: {\"segments\":[{\"text\":\"مقطع حرفي من الأصل\",\"kind\":\"paragraph\",\"bold\":true,\"italic\":false,\"underline\":false,\"color\":\"primary\",\"size\":\"normal\"}]}.",
  "قسّم النص إلى مقاطع متتابعة عند حدود الكلمات. جمع text بالمسافات يجب أن يساوي النص الأصلي حرفياً، بالترتيب وبكل علامات الترقيم والتشكيل والأرقام. ممنوع إعادة صياغة أو إضافة أو حذف أو تكرار أي كلمة.",
  "العنوان جزء من الأصل يُنقل إلى مقطع مستقل ولا يعاد في المتن. لا تضف عنوان الدرس. لا تدمج النقاط.",
  "نوّع فعلياً حسب المعنى ورقم النقطة: kind = heading أو subheading أو paragraph؛ color = primary أو success أو warning أو foreground؛ size = small أو normal أو large أو title. استخدم العريض والمائل والتسطير موضعياً، ولا تجعل جميع النقاط بنفس القالب. لا تكتب HTML.",
].join("\n");

async function run(system: string, label: string, d: ReturnType<typeof validate>) {
  const result = await aiComplete({
    messages: [
      { role: "system", content: system },
      { role: "user", content: `عنوان الدرس: ${d.title}\nهذا الجزء ${d.part} من ${d.parts}${d.parts > 1 ? " (نسّق هذا الجزء وحده كاملًا، دون مقدمة أو خاتمة)" : ""}${d.singlePoint ? "\nهذه نقطة واحدة فقط: أعد عنصر <p> واحدًا يحتوي كلمات النقطة نفسها مرة واحدة. ممنوع استخدام h3 أو h4 أو ul أو ol أو تكرار النص أو إضافة عنوان." : ""}\n\n${label}:\n${d.text}` },
    ],
  });
  if (!result.ok) return { ok: false as const, html: "", error: result.error ?? `خطأ ${result.status}` };
  const html = result.content.replace(/^```(?:html)?\s*/i, "").replace(/```\s*$/, "").trim();
  return html ? { ok: true as const, html, error: "" } : { ok: false as const, html: "", error: "رد فارغ" };
}

/** Owner-only: format one part of a lesson explanation. Client splits long text into ordered parts. */
export const formatLessonExplanation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]).inputValidator(validate)
  .handler(async ({ data, context }) => {
    await requireOwnerAccess(context);
    return run(EXPLAIN, "النص الأصلي", data);
  });

/** Owner-only: format one part of a lesson summary. */
export const formatLessonSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]).inputValidator(validate)
  .handler(async ({ data, context }) => {
    await requireOwnerAccess(context);
    const result = await aiComplete({ messages: [
      { role: "system", content: SUMMARY },
      { role: "user", content: `النقطة/الجزء ${data.part} من ${data.parts}. نوّع التنسيق عن النقاط المجاورة.\nالنص الأصلي:\n${summaryText(data.text)}` },
    ] });
    if (!result.ok) return { ok: false as const, html: "", error: result.error ?? "تعذر التنسيق" };
    try { return { ok: true as const, html: renderSummaryPlan(data.text, result.content), error: "" }; }
    catch (e) { return { ok: false as const, html: "", error: e instanceof Error ? e.message : "نتيجة غير مطابقة؛ أعد المحاولة" }; }
  });
