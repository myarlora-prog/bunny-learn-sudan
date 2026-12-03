import { describe, expect, it } from "vitest";
import {
  balanceQuizAnswers,
  draftIncludesLesson,
  extractRecontextSource,
  mergeFlashcards,
  mergeQuiz,
  sanitizeFlashcards,
  sanitizeQuiz,
  selectSourceDraft,
  validateFlashcards,
  validateQuiz,
  validateRecontextContent,
  type RecontextQuiz,
} from "./recontext";

const cards = Array.from({ length: 15 }, (_, index) => ({ front: `سؤال ${index + 1}`, back: `جواب ${index + 1}` }));
const quiz: RecontextQuiz[] = Array.from({ length: 15 }, (_, index) => ({
  question: `${index + 1}. سؤال تجريبي ${index + 1}`,
  options: [`صحيح ${index + 1}`, `خطأ أ ${index + 1}`, `خطأ ب ${index + 1}`, `خطأ ج ${index + 1}`],
  correct_index: 0,
  explanation: `شرح ${index + 1}`,
}));

const content = {
  explanation: "شرح تفصيلي كامل للدرس يغطي التعريفات والأمثلة والقوانين والتطبيقات العلمية الموجودة في المصدر الأصلي، مع عناوين وفقرات منظمة تساعد الطالب على الفهم والمراجعة دون حذف المعلومات الأساسية أو إضافة معلومات غير موجودة في الكتاب المدرسي.".repeat(2),
  summary: "ملخص شامل للمراجعة يحتوي على جميع الأفكار والتعريفات والنقاط المهمة في الدرس بصورة واضحة ومنظمة ودون اختصار يخل بالمعنى أو يحذف المعلومات الأساسية.",
  key_points: ["النقطة الأولى واضحة", "النقطة الثانية واضحة", "النقطة الثالثة واضحة", "النقطة الرابعة واضحة", "النقطة الخامسة واضحة"],
  key_terms: [],
  review_material: "مادة مراجعة منظمة تشمل الأسئلة والأمثلة والقوانين الأساسية للدرس كاملة.",
  duration_minutes: 20,
};

describe("recontext source selection", () => {
  it("matches the original unit and lesson instead of using generated content", () => {
    const draftContent = { units: [{ title: "الوحدة الأولى", lessons: [{ title: "الدرس الأول" }] }] };
    expect(draftIncludesLesson(draftContent, "الوحدة الأولى", "الدرس الأول")).toBe(true);
    expect(draftIncludesLesson(draftContent, "الوحدة الثانية", "الدرس الأول")).toBe(false);
    expect(draftIncludesLesson(draftContent, "الوحدة الأولى", "درس آخر")).toBe(false);
  });

  it("uses original source text only, never generated lesson content", () => {
    const draft = {
      id: "source",
      source_name: "كتاب",
      source_text: "النص الأصلي الكامل من الكتاب",
      published_at: null,
      created_at: "2026-01-01T00:00:00Z",
      content: { units: [{ title: "وحدة", lessons: [{ title: "درس", source_text: "نص الدرس الأصلي", explanation: "شرح مولد قديم", summary: "ملخص مولد قديم" }] }] },
    };
    expect(extractRecontextSource(draft, "وحدة", "درس")).toBe("نص الدرس الأصلي");
    expect(extractRecontextSource({ ...draft, content: { units: [] } }, "وحدة", "درس")).toBe("النص الأصلي الكامل من الكتاب");
    expect(extractRecontextSource({ ...draft, source_text: "" }, "وحدة", "درس")).toBe("نص الدرس الأصلي");
    expect(extractRecontextSource({ ...draft, source_text: "", content: { units: [{ title: "وحدة", lessons: [{ title: "درس", explanation: "شرح مولد" }] }] } }, "وحدة", "درس")).toBe("");
  });

  it("chooses the publication nearest to the live unit creation", () => {
    const base = { source_name: "كتاب", content: { units: [{ title: "وحدة", lessons: [{ title: "درس" }] }] } };
    const selected = selectSourceDraft([
      { ...base, id: "old", published_at: "2026-01-01T00:00:00Z", created_at: "2026-01-01T00:00:00Z" },
      { ...base, id: "near", published_at: "2026-01-10T00:10:00Z", created_at: "2026-01-10T00:05:00Z" },
    ], "وحدة", "2026-01-10T00:05:00Z", "درس");
    expect(selected?.id).toBe("near");
  });
});

describe("recontext completeness", () => {
  it("accepts complete content and preserves summary point strings", () => {
    expect(() => validateRecontextContent(content)).not.toThrow();
    expect(content.key_points).toHaveLength(5);
  });

  it("rejects incomplete content", () => {
    expect(() => validateRecontextContent({ ...content, summary: "قصير" })).toThrow("الملخص");
  });

  it("requires exactly 15 distinct nonblank flashcards", () => {
    expect(() => validateFlashcards(cards)).not.toThrow();
    expect(() => validateFlashcards(cards.slice(0, 14))).toThrow("15");
    expect(() => validateFlashcards([...cards.slice(0, 14), cards[0]!])).toThrow("مكررة");
  });

  it("merges only new cards and questions when filling missing items", () => {
    expect(mergeFlashcards(cards.slice(0, 14), [cards[0]!, cards[14]!])).toHaveLength(15);
    expect(mergeQuiz(quiz.slice(0, 14), [quiz[0]!, quiz[14]!])).toHaveLength(15);
  });

  it("requires 15 distinct four-option questions with a valid answer", () => {
    expect(() => validateQuiz(quiz)).not.toThrow();
    expect(() => validateQuiz(quiz.slice(0, 14))).toThrow("15");
    expect(() => validateQuiz([...cards.slice(0, 14).map((_, index) => quiz[index]!), { ...quiz[14]!, options: ["أ", "ب", "ج"] }])).toThrow();
    expect(() => validateQuiz([...quiz.slice(0, 14), { ...quiz[14]!, correct_index: 4 }])).toThrow();
  });

  it("drops malformed generated items before retrying", () => {
    expect(sanitizeFlashcards({ flashcards: [{ front: "", back: "جواب" }, ...cards] })).toHaveLength(15);
    expect(sanitizeQuiz({ quiz: [{ ...quiz[0]!, options: ["أ", "ب"] }, ...quiz.slice(1)] })).toHaveLength(14);
  });

  it("balances correct answers without detaching the correct option", () => {
    const balanced = balanceQuizAnswers(quiz, () => 0.42);
    const counts = [0, 0, 0, 0];
    balanced.forEach((question, index) => {
      counts[question.correct_index]! += 1;
      expect(question.options[question.correct_index]).toBe(`صحيح ${index + 1}`);
    });
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    expect(() => validateQuiz(balanced)).not.toThrow();
  });
});
