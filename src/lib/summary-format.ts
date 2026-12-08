import { Parser } from "htmlparser2";

const blocks = new Set(["p", "br", "div", "h2", "h3", "h4", "li", "tr", "td", "th", "blockquote"]);
export function summaryText(html: string): string {
  let text = "";
  const parser = new Parser({
    ontext: (value) => { text += value; },
    onopentag: (tag) => { if (blocks.has(tag)) text += " "; },
    onclosetag: (tag) => { if (blocks.has(tag)) text += " "; },
  }, { decodeEntities: true });
  parser.write(html); parser.end();
  return text.replace(/\s+/gu, " ").trim();
}

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
type Segment = { text: string; kind?: string; bold?: boolean; italic?: boolean; underline?: boolean; color?: string; size?: string };
const colors: Record<string, string> = { primary: "var(--primary)", success: "var(--success)", warning: "var(--warning)", foreground: "var(--foreground)" };
const sizes: Record<string, string> = { small: "14px", normal: "16px", large: "20px", title: "24px" };

/** AI chooses presentation only. Every displayed character must come from the original source. */
export function renderSummaryPlan(source: string, response: string): string {
  const original = summaryText(source);
  const parsed: unknown = JSON.parse(response.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim());
  if (!parsed || typeof parsed !== "object" || !("segments" in parsed) || !Array.isArray(parsed.segments) || !parsed.segments.length) throw new Error("خطة التنسيق غير صالحة؛ أعد المحاولة");
  const segments: Segment[] = parsed.segments.map((value: unknown) => {
    if (!value || typeof value !== "object" || !("text" in value) || typeof value.text !== "string" || !value.text.trim()) throw new Error("مقطع تنسيق غير صالح");
    return value as Segment;
  });
  if (segments.map((s) => s.text.trim()).join(" ").replace(/\s+/gu, " ") !== original) throw new Error("التنسيق غيّر أو كرر كلمات الأصل؛ أعد المحاولة");
  // Ignore AI text for rendering; slice only the verified original, including its separators.
  let cursor = 0;
  const html = segments.map((s, index) => {
    const length = s.text.trim().replace(/\s+/gu, " ").length;
    if (index > 0 && original[cursor] === " ") cursor++;
    let body = escape(original.slice(cursor, cursor + length)); cursor += length;
    if (s.bold === true) body = `<strong>${body}</strong>`;
    if (s.italic === true) body = `<em>${body}</em>`;
    if (s.underline === true) body = `<u>${body}</u>`;
    const color = colors[s.color ?? ""] ?? colors["foreground"];
    const size = sizes[s.size ?? ""] ?? sizes["normal"];
    body = `<span style="color: ${color}; font-size: ${size}">${body}</span>`;
    const tag = s.kind === "heading" ? "h3" : s.kind === "subheading" ? "h4" : "p";
    return `<${tag}>${body}</${tag}>`;
  }).join("\n");
  if (summaryText(html) !== original) throw new Error("لم يُتحقق من سلامة التنسيق");
  return html;
}