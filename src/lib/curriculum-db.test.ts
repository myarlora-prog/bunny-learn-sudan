import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";

const { results, from } = vi.hoisted(() => {
  const results: Record<string, { data: unknown; error: unknown }> = {};
  const from = vi.fn((table: string) => {
    const chain = {
      select: () => chain,
      eq: () => chain,
      order: () => Promise.resolve(results[table]),
      maybeSingle: () => Promise.resolve(results[table]),
    };
    return chain;
  });
  return { results, from };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from } }));
import { fetchLessonData } from "./curriculum-db";

beforeEach(() => {
  from.mockClear();
  results["lessons"] = { data: {
    id: "old-lesson", title: "درس قديم", duration_minutes: 20, published: true, free_access: true,
    units: { id: "old-unit", title: "وحدة", subjects: { id: "old-subject", name: "مادة", icon: "book", color: "primary" } },
  }, error: null };
  results["lesson_content"] = { data: { explanation: "شرح محفوظ\n\nفقرة ثانية", key_points: ["<b>نقطة منسقة</b>"], summary: "ملخص محفوظ" }, error: null };
  results["flashcards"] = { data: [{ front: "سؤال بطاقة", back: "جواب بطاقة", sort_order: 0 }], error: null };
  results["quiz_questions"] = { data: [{ question: "سؤال محفوظ", options: ["أ", "ب", "ج", "د"], correct_index: 2, explanation: "سبب الإجابة", sort_order: 0 }], error: null };
});

describe("existing lesson data reads", () => {
  it("returns all four saved sections without changing formatted summary points or quiz answers", async () => {
    const data = await fetchLessonData("old-lesson");
    expect(data?.lesson.explanation).toEqual(["شرح محفوظ", "فقرة ثانية"]);
    expect(data?.lesson.summary).toEqual(["<b>نقطة منسقة</b>", "ملخص محفوظ"]);
    expect(data?.lesson.flashcards).toEqual([{ q: "سؤال بطاقة", a: "جواب بطاقة" }]);
    expect(data?.lesson.quiz).toEqual([{ q: "سؤال محفوظ", options: ["أ", "ب", "ج", "د"], correct: 2, hint: "سبب الإجابة" }]);
  });

  for (const table of ["lesson_content", "flashcards", "quiz_questions"]) {
    it(`rejects a failed ${table} read instead of returning empty content to the cache`, async () => {
      const error = { code: "42501", message: "permission denied" };
      results[table] = { data: null, error };
      await expect(fetchLessonData("old-lesson")).rejects.toEqual(error);
    });
  }

  it("keeps previously downloaded lesson content when a refresh fails", async () => {
    const cache = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const key = ["lesson", "old-lesson"];
    const saved = await fetchLessonData("old-lesson");
    cache.setQueryData(key, saved);
    results["lesson_content"] = { data: null, error: { code: "42501", message: "permission denied" } };
    await expect(cache.fetchQuery({ queryKey: key, queryFn: () => fetchLessonData("old-lesson"), staleTime: 0 })).rejects.toMatchObject({ code: "42501" });
    expect(cache.getQueryData(key)).toEqual(saved);
    cache.clear();
  });

  it("still allows genuinely absent content on inaccessible lessons without bypassing RLS", async () => {
    results["lesson_content"] = { data: null, error: null };
    results["flashcards"] = { data: [], error: null };
    results["quiz_questions"] = { data: [], error: null };
    const data = await fetchLessonData("old-lesson");
    expect(data?.lesson.explanation).toEqual([]);
    expect(data?.lesson.flashcards).toEqual([]);
    expect(data?.lesson.quiz).toEqual([]);
  });
});