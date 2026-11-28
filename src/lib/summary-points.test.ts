import { describe, expect, it } from "vitest";
import { fromPoints, toPoints } from "./summary-points";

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
});
