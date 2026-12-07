import { describe, expect, it } from "vitest";
import { memoryStorage } from "./storage";
import {
  buildQuizQuestion,
  createQuizSessionState,
  filterQuizPool,
  parseSeriesSize,
  quizSessionReducer,
  type QuizItem,
} from "./quiz";

const items: QuizItem[] = [
  { id: "a", label: "Alpha", category: "galliformes" },
  { id: "b", label: "Beta", category: "galliformes" },
  { id: "c", label: "Gamma", category: "galliformes" },
  { id: "d", label: "Delta", category: "psittaciformes" },
  { id: "e", label: "Epsilon", category: "psittaciformes" },
];

describe("parseSeriesSize", () => {
  it("parses 10 and 20 only", () => {
    expect(parseSeriesSize("10")).toBe(10);
    expect(parseSeriesSize("20")).toBe(20);
    expect(parseSeriesSize("15")).toBeNull();
  });
});

describe("buildQuizQuestion", () => {
  it("returns 4 unique choices including the target", () => {
    const q = buildQuizQuestion({ items });
    expect(q).not.toBeNull();
    expect(q!.choices).toHaveLength(4);
    expect(new Set(q!.choices).size).toBe(4);
    expect(q!.choices[q!.correctIndex]).toBe(q!.item.label);
  });

  it("returns null when not enough distractors", () => {
    const q = buildQuizQuestion({
      items: items.slice(0, 2),
      choiceCount: 4,
    });
    expect(q).toBeNull();
  });

  it("excludes seen ids from the target pool when enough remain", () => {
    const q = buildQuizQuestion({
      items,
      excludeIds: ["a", "b"],
    });
    expect(q).not.toBeNull();
    expect(["a", "b"]).not.toContain(q!.item.id);
  });
});

describe("quizSessionReducer", () => {
  it("tracks cumulative score outside a series", () => {
    const storage = memoryStorage();
    let state = createQuizSessionState("test.quiz", storage);
    state = quizSessionReducer(state, {
      type: "START",
      scoreKey: "test.quiz",
      storage,
      now: 1,
    });
    state = quizSessionReducer(state, {
      type: "ANSWER",
      itemId: "a",
      itemLabel: "Alpha",
      choiceLabel: "Alpha",
      correct: true,
      scoreKey: "test.quiz",
      storage,
      now: 2,
    });
    expect(state.cumulative).toEqual({ correct: 1, answered: 1 });
  });

  it("finishes a series of 10 after 10 answers", () => {
    const storage = memoryStorage();
    let state = quizSessionReducer(createQuizSessionState(), {
      type: "START",
      seriesSize: 10,
      storage,
      scoreKey: "s",
      now: 1,
    });
    for (let i = 0; i < 10; i += 1) {
      state = quizSessionReducer(state, {
        type: "ANSWER",
        itemId: `id-${i}`,
        itemLabel: `L${i}`,
        choiceLabel: `L${i}`,
        correct: i % 2 === 0,
        storage,
        scoreKey: "s",
        now: 2 + i,
      });
    }
    expect(state.done).toBe(true);
    expect(state.bilan?.total).toBe(10);
    expect(state.bilan?.score).toBe(5);
  });

  it("replays only missed ids", () => {
    let state = quizSessionReducer(createQuizSessionState(), {
      type: "START",
      seriesSize: 2,
      now: 1,
    });
    state = quizSessionReducer(state, {
      type: "ANSWER",
      itemId: "a",
      itemLabel: "A",
      choiceLabel: "B",
      correct: false,
      now: 2,
    });
    state = quizSessionReducer(state, {
      type: "ANSWER",
      itemId: "b",
      itemLabel: "B",
      choiceLabel: "B",
      correct: true,
      now: 3,
    });
    state = quizSessionReducer(state, { type: "REPLAY_MISSES", now: 4 });
    expect(state.focusIds).toEqual(["a"]);
    expect(state.done).toBe(false);
    const pool = filterQuizPool(items, state);
    expect(pool.map((i) => i.id)).toEqual(["a"]);
  });
});
