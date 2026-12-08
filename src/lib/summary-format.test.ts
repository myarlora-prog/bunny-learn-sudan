import { describe, expect, it } from "vitest";
import { renderSummaryPlan, summaryText } from "./summary-format";
import { summaryFormattingComplete } from "./summary-points";

describe("lossless summary presentation plans", () => {
  it.each([5, 10, 20])("renders all %i source points without repeating headings", (count) => {
    const source = Array.from({ length: count }, (_, i) => `التعريف ${i + 1}: معلومة أصلية كاملة.`);
    const output = source.map((text, i) => renderSummaryPlan(text, JSON.stringify({ segments: [
      { text: `التعريف ${i + 1}:`, kind: i % 2 ? "subheading" : "heading", color: i % 2 ? "success" : "primary", size: "large", bold: true },
      { text: "معلومة أصلية كاملة.", italic: true, underline: true },
    ] })));
    expect(summaryFormattingComplete(source, output)).toBe(true);
    expect(output.map(summaryText)).toEqual(source);
  });
  it("rejects added, omitted, duplicated and reordered source text", () => {
    for (const text of ["العلم العلم مفيد", "العلم مفيد", "نور العلم مفيد", "العلم نور مفيد جديد"]) {
      expect(() => renderSummaryPlan("العلم نور مفيد", JSON.stringify({ segments: [{ text }] }))).toThrow();
    }
  });
  it("preserves a point beyond the old 12000-character truncation", () => {
    const source = "معلومة كاملة ".repeat(1300).trim();
    expect(summaryText(renderSummaryPlan(source, JSON.stringify({ segments: [{ text: source }] })))).toBe(source);
  });
});