import { describe, expect, it } from "vitest";
import type { Label } from "./types";
import {
  DRAG_THRESHOLD_PX,
  createExerciseState,
  exerciseReducer,
  shouldStartDrag,
} from "./exerciseMachine";
import { createProgressStore } from "../progress";
import { memoryStorage } from "../storage";

const labels: Label[] = [
  {
    id: "a",
    text: "Os A",
    x: 10,
    y: 10,
    color: "violet",
    region: "Zone A",
    hint: "Indice A",
  },
  { id: "b", text: "Os B", x: 20, y: 20, color: "violet", region: "Zone B" },
  { id: "c", text: "Os C", x: 30, y: 30, color: "bleu" },
];

const progress = createProgressStore({ storageKey: "test-exercise" });

function withStorage() {
  return { storage: memoryStorage(), progress };
}

describe("shouldStartDrag", () => {
  it("does not start drag under threshold (touch-then-touch)", () => {
    expect(shouldStartDrag(0, 0, 3, 4)).toBe(false);
    expect(shouldStartDrag(0, 0, DRAG_THRESHOLD_PX, 0)).toBe(false);
  });

  it("starts drag once movement exceeds threshold", () => {
    expect(shouldStartDrag(0, 0, 9, 0)).toBe(true);
  });
});

describe("exerciseReducer — entraînement", () => {
  it("solves a correct placement and finishes with bilan including correct answers", () => {
    const deps = withStorage();
    let state = createExerciseState();
    state = exerciseReducer(state, {
      type: "SET_MODE",
      mode: "entrainement",
      labels,
      layers: new Set(["violet", "bleu"]),
      now: 1000,
      ...deps,
    });
    expect(state.pool).toHaveLength(3);

    for (const label of state.pool) {
      state = exerciseReducer(state, {
        type: "PLACE",
        labelId: label.id,
        targetId: label.id,
        now: 1000,
        ...deps,
      });
    }
    expect(state.done).toBe(true);
    expect(state.bilan).not.toBeNull();
    expect(state.bilan!.rows.every((r) => r.correct)).toBe(true);
    expect(state.solved.size).toBe(3);
  });

  it("keeps shakeId after a miss so UI can animate", () => {
    const deps = withStorage();
    let state = createExerciseState();
    state = exerciseReducer(state, {
      type: "SET_MODE",
      mode: "entrainement",
      labels,
      layers: new Set(["violet", "bleu"]),
      now: 1,
      ...deps,
    });
    const first = state.order[0];
    const other = state.order.find((id) => id !== first)!;
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: first,
      targetId: other,
      now: 2,
      ...deps,
    });
    expect(state.shakeId).toBe(first);
    expect(state.shakeUntil).toBeGreaterThan(2);
    expect(state.solved.has(first)).toBe(false);
  });

  it("blinks target after two misses", () => {
    const deps = withStorage();
    let state = createExerciseState();
    state = exerciseReducer(state, {
      type: "SET_MODE",
      mode: "entrainement",
      labels: [labels[0], labels[1]],
      layers: new Set(["violet"]),
      now: 1,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "a",
      targetId: "b",
      now: 2,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "a",
      targetId: "b",
      now: 3,
      ...deps,
    });
    expect(state.blinkId).toBe("a");
    expect(state.tip).toMatch(/clignote/);
  });
});

describe("exerciseReducer — contrôle", () => {
  it("does not clear a placement on miss drop", () => {
    const deps = withStorage();
    let state = createExerciseState();
    state = exerciseReducer(state, {
      type: "SET_MODE",
      mode: "controle",
      labels: [labels[0], labels[1]],
      layers: new Set(["violet"]),
      now: 1,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "a",
      targetId: "a",
      now: 2,
      ...deps,
    });
    expect(state.placed.a).toBe("a");
    state = exerciseReducer(state, { type: "DROP_MISS", labelId: "a" });
    expect(state.placed.a).toBe("a");
  });

  it("after verify, correct labels move to solved", () => {
    const deps = withStorage();
    let state = createExerciseState();
    state = exerciseReducer(state, {
      type: "SET_MODE",
      mode: "controle",
      labels: [labels[0], labels[1]],
      layers: new Set(["violet"]),
      now: 1,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "a",
      targetId: "a",
      now: 2,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "b",
      targetId: "b",
      now: 3,
      ...deps,
    });
    state = exerciseReducer(state, { type: "VERIFY", now: 4, ...deps });
    expect(state.verified).toBe(true);
    expect(state.solved.has("a")).toBe(true);
    expect(state.solved.has("b")).toBe(true);
  });

  it("bilan lists given answer and expected text for mistakes", () => {
    const deps = withStorage();
    let state = createExerciseState();
    state = exerciseReducer(state, {
      type: "SET_MODE",
      mode: "controle",
      labels: [labels[0], labels[1]],
      layers: new Set(["violet"]),
      now: 1,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "a",
      targetId: "b",
      now: 2,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "b",
      targetId: "a",
      now: 3,
      ...deps,
    });
    state = exerciseReducer(state, { type: "VERIFY", now: 4, ...deps });
    const badA = state.bilan!.rows.find((r) => r.id === "a")!;
    expect(badA.correct).toBe(false);
    expect(badA.given).toBe("Os B");
    expect(badA.expected).toBe("Os A");
  });

  it("replays only missed labels", () => {
    const deps = withStorage();
    let state = createExerciseState();
    state = exerciseReducer(state, {
      type: "SET_MODE",
      mode: "controle",
      labels,
      layers: new Set(["violet", "bleu"]),
      now: 1,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "a",
      targetId: "a",
      now: 2,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "b",
      targetId: "b",
      now: 3,
      ...deps,
    });
    state = exerciseReducer(state, {
      type: "PLACE",
      labelId: "c",
      targetId: "a",
      now: 4,
      ...deps,
    });
    state = exerciseReducer(state, { type: "VERIFY", now: 5, ...deps });
    state = exerciseReducer(state, { type: "REPLAY_MISSES", now: 6, ...deps });
    expect(state.pool.map((l) => l.id).sort()).toEqual(["a", "c"]);
    expect(state.verified).toBe(false);
    expect(state.done).toBe(false);
  });
});
