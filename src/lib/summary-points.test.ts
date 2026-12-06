import { describe, expect, it } from "vitest";
import { fromPoints, summaryFormattingComplete, toPoints } from "./summary-points";

describe("summary points", () => {
  it("exposes every key point plus the summary as separate editable points", () => {
    const keys = Array.from({ length: 11 }, (_, i) => `نقطة ${i + 1}`);
    const { points, hasSummary } = toPoints(keys, "الخلاصة");
    expect(points).toHaveLength(12);
    expect(points[0]).toBe("نقطة 1");
    expect(points[11]).toBe("الخلاصة");
    expect(hasSummary).toBe(true);
  });
  it("saves all formatted points back without merging or loss", () => {
    const edited = ["<p><strong>أ</strong></p>", "<p><em>ب</em></p>", "<p><u>ج</u></p>"];
    expect(fromPoints(edited, true)).toEqual({ keyPoints: edited.slice(0, 2), summary: edited[2] });
    expect(fromPoints(edited, false)).toEqual({ keyPoints: edited, summary: "" });
  });
  it("drops emptied points only", () => {
    expect(fromPoints(["<p>أ</p>", "<p></p>", "<p>ج</p>"], false).keyPoints).toEqual(["<p>أ</p>", "<p>ج</p>"]);
  });
  it.each([5, 10, 20])("accepts complete formatting for all %i points", (count) => {
    const original = Array.from({ length: count }, (_, i) => `النقطة ${i + 1} تحتوي معلومة أصلية مهمة`);
    const formatted = original.map((point) => `<p><strong>${point}</strong></p>`);
    expect(summaryFormattingComplete(original, formatted)).toBe(true);
    expect(fromPoints(formatted, true).keyPoints).toHaveLength(count - 1);
  });
  it("rejects a missing, shortened or expanded point without touching the original", () => {
    const original = ["النقطة الأولى كاملة", "النقطة الثانية كاملة"];
    expect(summaryFormattingComplete(original, ["<p>النقطة الأولى كاملة</p>"])).toBe(false);
    expect(summaryFormattingComplete(original, ["<p>النقطة الأولى</p>", "<p>النقطة الثانية كاملة</p>"])).toBe(false);
    expect(summaryFormattingComplete(original, ["<p>النقطة الأولى كاملة جدًا</p>", "<p>النقطة الثانية كاملة</p>"])).toBe(false);
    expect(original).toEqual(["النقطة الأولى كاملة", "النقطة الثانية كاملة"]);
  });
});
