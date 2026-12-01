export type RecontextContent = {
  explanation: string;
  summary: string;
  key_points: string[];
  key_terms: { term: string; meaning: string }[];
  review_material: string;
  duration_minutes: number;
};

export type RecontextFlashcard = { front: string; back: string };
export type RecontextQuiz = {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
};

export type RecontextDraft = {
  id: string;
  source_name: string;
  content: unknown;
  published_at: string | null;
  created_at: string;
  source_text?: string;
};

const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

const text = (value: unknown) => String(value ?? "").trim();

export function normalizeRecontextText(value: unknown): string {
  return text(value)
    .normalize("NFKC")
    .replace(/[\u064b-\u065f\u0670]/g, "")
    .replace(/^\s*\d+[.)\-]?\s*/, "")
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("ar");
}

export function draftIncludesLesson(content: unknown, unitTitle: string, lessonTitle: string): boolean {
  const units = record(content)["units"];
  if (!Array.isArray(units)) return false;
  const unitKey = normalizeRecontextText(unitTitle);
  const lessonKey = normalizeRecontextText(lessonTitle);
  return units.some((unitValue) => {
    const unit = record(unitValue);
    if (normalizeRecontextText(unit["title"]) !== unitKey) return false;
    const lessons = unit["lessons"];
    return Array.isArray(lessons) && lessons.some((lesson) => normalizeRecontextText(record(lesson)["title"]) === lessonKey);
  });
}

/** Pick the import published nearest to the live unit's creation, never generated lesson content. */
export function selectSourceDraft(
  drafts: RecontextDraft[],
  unitTitle: string,
  unitCreatedAt: string,
  lessonTitle: string,
): RecontextDraft | null {
  const unitTime = Date.parse(unitCreatedAt);
  return drafts
    .filter((draft) => draftIncludesLesson(draft.content, unitTitle, lessonTitle))
    .sort((a, b) => {
      const aTime = Date.parse(a.published_at ?? a.created_at);
      const bTime = Date.parse(b.published_at ?? b.created_at);
      const distance = Math.abs(aTime - unitTime) - Math.abs(bTime - unitTime);
      return distance || bTime - aTime;
    })[0] ?? null;
}

/** Use only source text captured from the original import, never generated explanations or summaries. */
export function extractRecontextSource(draft: RecontextDraft, unitTitle: string, lessonTitle: string): string {
  const units = record(draft.content)["units"];
  if (Array.isArray(units)) {
    const unitKey = normalizeRecontextText(unitTitle);
    const lessonKey = normalizeRecontextText(lessonTitle);
    for (const unitValue of units) {
      const unit = record(unitValue);
      if (normalizeRecontextText(unit["title"]) !== unitKey) continue;
      const lessons = unit["lessons"];
      if (!Array.isArray(lessons)) continue;
      for (const lessonValue of lessons) {
        const lesson = record(lessonValue);
        if (normalizeRecontextText(lesson["title"]) === lessonKey && text(lesson["source_text"])) {
          return text(lesson["source_text"]);
        }
      }
    }
  }
  return text(draft.source_text);
}

export function sanitizeRecontextContent(value: unknown): RecontextContent {
  const input = record(value);
  const keyTerms = Array.isArray(input["key_terms"]) ? input["key_terms"] : [];
  return {
    explanation: text(input["explanation"]),
    summary: text(input["summary"]),
    key_points: Array.isArray(input["key_points"]) ? input["key_points"].map(text).filter(Boolean) : [],
    key_terms: keyTerms.flatMap((termValue) => {
      const term = record(termValue);
      return text(term["term"]) && text(term["meaning"])
        ? [{ term: text(term["term"]), meaning: text(term["meaning"]) }]
        : [];
    }),
    review_material: text(input["review_material"]),
    duration_minutes: Math.max(1, Math.min(600, Math.round(Number(input["duration_minutes"]) || 20))),
  };
}

export function validateRecontextContent(content: RecontextContent): void {
  if (content.explanation.length < 300) throw new Error("الشرح غير مكتمل؛ المطلوب شرح تفصيلي لا يقل عن 300 حرف");
  if (content.summary.length < 100) throw new Error("الملخص غير مكتمل؛ المطلوب ملخص شامل لا يقل عن 100 حرف");
  if (content.key_points.length < 5 || content.key_points.some((point) => point.length < 8)) {
    throw new Error("نقاط الملخص غير مكتملة؛ المطلوب خمس نقاط واضحة على الأقل");
  }
  if (content.review_material.length < 40) throw new Error("مادة المراجعة غير مكتملة");
}

export function sanitizeFlashcards(value: unknown): RecontextFlashcard[] {
  const input = record(value);
  const cards = Array.isArray(input["flashcards"]) ? input["flashcards"] : Array.isArray(value) ? value : [];
  return cards.flatMap((cardValue) => {
    const card = record(cardValue);
    return text(card["front"]) && text(card["back"])
      ? [{ front: text(card["front"]), back: text(card["back"]) }]
      : [];
  });
}

export function mergeFlashcards(...groups: RecontextFlashcard[][]): RecontextFlashcard[] {
  const seen = new Set<string>();
  const merged: RecontextFlashcard[] = [];
  for (const card of groups.flat()) {
    const key = normalizeRecontextText(card.front);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(card);
  }
  return merged;
}

export function validateFlashcards(cards: RecontextFlashcard[]): void {
  if (cards.length !== 15 || mergeFlashcards(cards).length !== 15 || cards.some((card) => !card.front.trim() || !card.back.trim())) {
    throw new Error(`البطاقات غير مكتملة أو مكررة؛ وصل ${cards.length} بطاقة والمطلوب 15 بطاقة فريدة`);
  }
}

export function sanitizeQuiz(value: unknown): RecontextQuiz[] {
  const input = record(value);
  const questions = Array.isArray(input["quiz"]) ? input["quiz"] : Array.isArray(value) ? value : [];
  return questions.flatMap((questionValue) => {
    const question = record(questionValue);
    const options = Array.isArray(question["options"]) ? question["options"].map(text) : [];
    const correctIndex = Number(question["correct_index"]);
    const valid = text(question["question"])
      && options.length === 4
      && options.every(Boolean)
      && new Set(options.map(normalizeRecontextText)).size === 4
      && Number.isInteger(correctIndex)
      && correctIndex >= 0
      && correctIndex < 4
      && text(question["explanation"]);
    return valid ? [{
      question: text(question["question"]),
      options,
      correct_index: correctIndex,
      explanation: text(question["explanation"]),
    }] : [];
  });
}

export function mergeQuiz(...groups: RecontextQuiz[][]): RecontextQuiz[] {
  const seen = new Set<string>();
  const merged: RecontextQuiz[] = [];
  for (const question of groups.flat()) {
    const key = normalizeRecontextText(question.question);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(question);
  }
  return merged;
}

export function validateQuiz(quiz: RecontextQuiz[]): void {
  if (quiz.length !== 15 || mergeQuiz(quiz).length !== 15) {
    throw new Error(`الاختبار غير مكتمل أو مكرر؛ وصل ${quiz.length} سؤالًا والمطلوب 15 سؤالًا فريدًا`);
  }
  if (quiz.some((question) => question.options.length !== 4
    || new Set(question.options.map(normalizeRecontextText)).size !== 4
    || !Number.isInteger(question.correct_index)
    || question.correct_index < 0
    || question.correct_index > 3
    || !question.explanation.trim())) {
    throw new Error("كل سؤال يجب أن يحتوي على أربعة خيارات مختلفة وإجابة صحيحة محددة وشرح");
  }
}

/** Keep each answer attached to its question while balancing correct positions 4/4/4/3. */
export function balanceQuizAnswers(quiz: RecontextQuiz[], random: () => number = Math.random): RecontextQuiz[] {
  const positions = quiz.map((_, index) => index % 4);
  for (let index = positions.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [positions[index], positions[other]] = [positions[other]!, positions[index]!];
  }
  return quiz.map((question, index) => {
    const options = [...question.options];
    const target = positions[index]!;
    [options[question.correct_index], options[target]] = [options[target]!, options[question.correct_index]!];
    return { ...question, options, correct_index: target };
  });
}
