/** Student summary = key_points (in order) followed by the summary field as the last point. */
export type SummaryPoints = { points: string[]; hasSummary: boolean };

export function toPoints(keyPoints: string[], summary: string): SummaryPoints {
  const hasSummary = summary.trim() !== "";
  return { points: [...keyPoints, ...(hasSummary ? [summary] : [])], hasSummary };
}

const blank = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim() === "";

/** Split edited points back into the two saved fields, dropping empty points. */
export function fromPoints(points: string[], hasSummary: boolean): { keyPoints: string[]; summary: string } {
  const kept = points.filter((p) => !blank(p));
  if (!hasSummary || kept.length === 0) return { keyPoints: kept, summary: "" };
  return { keyPoints: kept.slice(0, -1), summary: kept[kept.length - 1]! };
}
