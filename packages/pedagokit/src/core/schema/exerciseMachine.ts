import { createProgressStore, type ProgressStore } from "../progress";
import { defaultStorage, type StorageLike } from "../storage";
import { labelStyle } from "./labelLayout";
import type { Label } from "./types";

export const DRAG_THRESHOLD_PX = 8;
export const SHAKE_MS = 400;
export const HIT_RADIUS_PX = 28;

export type ExerciseMode = "consulter" | "entrainement" | "controle";

export interface BilanRow {
  id: string;
  text: string;
  correct: boolean;
  given: string;
  expected: string;
}

export interface Bilan {
  score: number;
  total: number;
  elapsedMs: number;
  rows: BilanRow[];
}

export interface ExerciseState {
  mode: ExerciseMode;
  pool: Label[];
  order: string[];
  solved: Set<string>;
  misses: Record<string, number>;
  placed: Record<string, string>;
  selectedId: string | null;
  blinkId: string | null;
  shakeId: string | null;
  shakeUntil: number;
  verified: boolean;
  done: boolean;
  startedAt: number;
  reviewIds: Set<string> | null;
  roundMisses: Record<string, string>;
  tip: string;
  bilan: Bilan | null;
  schemaKey: string;
}

export type ExerciseAction =
  | {
      type: "SET_MODE";
      mode: ExerciseMode;
      labels: Label[];
      layers: Set<string>;
      schemaKey?: string;
      reviewIds?: Set<string> | null;
      now?: number;
      storage?: StorageLike;
      progress?: ProgressStore;
    }
  | {
      type: "START_ROUND";
      labels: Label[];
      layers: Set<string>;
      reviewIds?: Set<string> | null;
      now?: number;
      storage?: StorageLike;
      progress?: ProgressStore;
    }
  | { type: "SELECT"; labelId: string | null }
  | {
      type: "PLACE";
      labelId: string;
      targetId: string;
      now?: number;
      storage?: StorageLike;
      progress?: ProgressStore;
    }
  | { type: "DROP_MISS"; labelId: string }
  | { type: "CLEAR_SHAKE" }
  | {
      type: "VERIFY";
      now?: number;
      storage?: StorageLike;
      progress?: ProgressStore;
    }
  | {
      type: "REPLAY_MISSES";
      now?: number;
      storage?: StorageLike;
      progress?: ProgressStore;
    }
  | { type: "SYNC_COORDS"; labels: Label[] };

const defaultProgress = createProgressStore({
  storageKey: "pedagokit-progress",
});

function resolveProgress(progress?: ProgressStore): ProgressStore {
  return progress ?? defaultProgress;
}

export function shouldStartDrag(
  startX: number,
  startY: number,
  x: number,
  y: number,
  threshold = DRAG_THRESHOLD_PX,
): boolean {
  return Math.hypot(x - startX, y - startY) > threshold;
}

export function createExerciseState(schemaKey = "skeleton"): ExerciseState {
  return {
    mode: "consulter",
    pool: [],
    order: [],
    solved: new Set(),
    misses: {},
    placed: {},
    selectedId: null,
    blinkId: null,
    shakeId: null,
    shakeUntil: 0,
    verified: false,
    done: false,
    startedAt: 0,
    reviewIds: null,
    roundMisses: {},
    tip: "",
    bilan: null,
    schemaKey,
  };
}

function shuffle<T>(list: T[]): T[] {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function inLayer(label: Label, layers: Set<string>): boolean {
  if (layers.has("labels")) return true;
  if (!layers.size) return false;
  const style = labelStyle(label);
  return layers.has(style) || Boolean(label.color && layers.has(label.color));
}

function startRound(
  state: ExerciseState,
  labels: Label[],
  layers: Set<string>,
  reviewIds: Set<string> | null | undefined,
  now: number,
  storage: StorageLike,
  progress: ProgressStore,
): ExerciseState {
  let pool = labels.filter((l) => inLayer(l, layers)).map((l) => ({ ...l }));
  const filter = reviewIds === undefined ? state.reviewIds : reviewIds;
  if (filter) pool = pool.filter((l) => filter.has(l.id));
  progress.setTotal(state.schemaKey, labels.length, storage);
  return {
    ...state,
    reviewIds: filter ?? null,
    pool,
    order: shuffle(pool.map((l) => l.id)),
    solved: new Set(),
    misses: {},
    placed: {},
    selectedId: null,
    blinkId: null,
    shakeId: null,
    shakeUntil: 0,
    verified: false,
    done: false,
    roundMisses: {},
    startedAt: now,
    bilan: null,
    tip: pool.length
      ? "Glisse une étiquette sur un point, ou touche-la puis touche le point."
      : "Aucune étiquette pour ces calques.",
  };
}

function finishTraining(state: ExerciseState, now: number): ExerciseState {
  const rows: BilanRow[] = state.pool.map((label) => ({
    id: label.id,
    text: label.text,
    correct: !state.roundMisses[label.id],
    given: state.roundMisses[label.id] || "",
    expected: label.text,
  }));
  const clean = rows.filter(
    (row) => row.correct && !state.roundMisses[row.id],
  ).length;
  return {
    ...state,
    done: true,
    bilan: {
      score: clean,
      total: rows.length,
      elapsedMs: now - state.startedAt,
      rows,
    },
    tip:
      clean === rows.length
        ? "Série réussie."
        : `${clean} sans erreur sur ${rows.length}.`,
  };
}

export function exerciseReducer(
  state: ExerciseState,
  action: ExerciseAction,
): ExerciseState {
  switch (action.type) {
    case "SET_MODE": {
      const mode =
        action.mode === "entrainement" || action.mode === "controle"
          ? action.mode
          : "consulter";
      const next: ExerciseState = {
        ...state,
        mode,
        schemaKey: action.schemaKey ?? state.schemaKey,
        bilan: null,
      };
      if (mode === "consulter") {
        return {
          ...next,
          pool: [],
          order: [],
          solved: new Set(),
          placed: {},
          selectedId: null,
          blinkId: null,
          shakeId: null,
          verified: false,
          done: false,
          tip: "",
        };
      }
      return startRound(
        next,
        action.labels,
        action.layers,
        action.reviewIds ?? null,
        action.now ?? Date.now(),
        action.storage ?? defaultStorage(),
        resolveProgress(action.progress),
      );
    }
    case "START_ROUND":
      return startRound(
        state,
        action.labels,
        action.layers,
        action.reviewIds,
        action.now ?? Date.now(),
        action.storage ?? defaultStorage(),
        resolveProgress(action.progress),
      );
    case "SELECT": {
      if (state.verified || (action.labelId && state.solved.has(action.labelId))) {
        return state;
      }
      const selectedId =
        action.labelId && state.selectedId === action.labelId
          ? null
          : action.labelId;
      return { ...state, selectedId };
    }
    case "DROP_MISS":
      return state;
    case "CLEAR_SHAKE":
      return { ...state, shakeId: null, shakeUntil: 0 };
    case "SYNC_COORDS": {
      const byId = new Map(action.labels.map((l) => [l.id, l]));
      const pool = state.pool.map((label) => {
        const src = byId.get(label.id);
        if (!src) return label;
        return { ...label, x: src.x, y: src.y };
      });
      return { ...state, pool };
    }
    case "PLACE": {
      if (state.mode === "entrainement") {
        return placeTraining(
          state,
          action.labelId,
          action.targetId,
          action.now ?? Date.now(),
          action.storage ?? defaultStorage(),
          resolveProgress(action.progress),
        );
      }
      if (state.mode === "controle") {
        return placeControl(state, action.labelId, action.targetId);
      }
      return state;
    }
    case "VERIFY":
      return verify(
        state,
        action.now ?? Date.now(),
        action.storage ?? defaultStorage(),
        resolveProgress(action.progress),
      );
    case "REPLAY_MISSES": {
      if (!state.bilan) return state;
      const missed = new Set(
        state.bilan.rows
          .filter((r) => !r.correct || state.roundMisses[r.id])
          .map((r) => r.id),
      );
      if (!missed.size) return state;
      const labels = state.pool.filter((l) => missed.has(l.id));
      return startRound(
        {
          ...state,
          mode: state.mode === "consulter" ? "entrainement" : state.mode,
        },
        labels,
        new Set(["labels", "violet", "bleu", "jaune", "rose"]),
        missed,
        action.now ?? Date.now(),
        action.storage ?? defaultStorage(),
        resolveProgress(action.progress),
      );
    }
    default:
      return state;
  }
}

function placeTraining(
  state: ExerciseState,
  labelId: string,
  targetId: string,
  now: number,
  storage: StorageLike,
  progress: ProgressStore,
): ExerciseState {
  const label = state.pool.find((item) => item.id === labelId);
  const target = state.pool.find((item) => item.id === targetId);
  if (!label || !target || state.solved.has(labelId)) return state;

  if (labelId === targetId) {
    const solved = new Set(state.solved);
    solved.add(labelId);
    progress.record(
      state.schemaKey,
      labelId,
      "ok",
      !state.roundMisses[labelId],
      storage,
      now,
    );
    const info = label.hint || label.region || "";
    let next: ExerciseState = {
      ...state,
      solved,
      selectedId: null,
      blinkId: null,
      shakeId: null,
      tip: info ? `Juste. ${info}` : "Juste.",
    };
    if (solved.size === state.pool.length) next = finishTraining(next, now);
    return next;
  }

  const misses = { ...state.misses, [labelId]: (state.misses[labelId] || 0) + 1 };
  const roundMisses = { ...state.roundMisses, [labelId]: target.text };
  progress.record(state.schemaKey, labelId, "miss", false, storage, now);
  const zone = label.region ? ` Zone : ${label.region}.` : "";
  const hint = misses[labelId] >= 2 ? " La bonne cible clignote." : "";
  return {
    ...state,
    misses,
    roundMisses,
    selectedId: null,
    shakeId: labelId,
    shakeUntil: now + SHAKE_MS,
    blinkId: misses[labelId] >= 2 ? labelId : state.blinkId,
    tip: `Pas celle-ci.${zone}${hint}`,
  };
}

function placeControl(
  state: ExerciseState,
  labelId: string,
  targetId: string,
): ExerciseState {
  if (state.verified) return state;
  const placed = { ...state.placed };
  Object.keys(placed).forEach((id) => {
    if (placed[id] === targetId) delete placed[id];
  });
  placed[labelId] = targetId;
  const label = state.pool.find((item) => item.id === labelId);
  return {
    ...state,
    placed,
    selectedId: null,
    tip: label
      ? `${label.text} posée. Tu pourras encore la déplacer.`
      : state.tip,
  };
}

function verify(
  state: ExerciseState,
  now: number,
  storage: StorageLike,
  progress: ProgressStore,
): ExerciseState {
  if (state.mode !== "controle" || state.verified) return state;
  const byId = new Map(state.pool.map((label) => [label.id, label]));
  const solved = new Set<string>();
  const roundMisses = { ...state.roundMisses };
  const rows: BilanRow[] = state.pool.map((label) => {
    const targetId = state.placed[label.id];
    const correct = targetId === label.id;
    const given = targetId ? byId.get(targetId)?.text || "" : "";
    if (correct) {
      solved.add(label.id);
      progress.record(state.schemaKey, label.id, "ok", true, storage, now);
    } else {
      progress.record(state.schemaKey, label.id, "miss", false, storage, now);
      roundMisses[label.id] = given;
    }
    return {
      id: label.id,
      text: label.text,
      correct,
      given,
      expected: label.text,
    };
  });
  const score = rows.filter((r) => r.correct).length;
  return {
    ...state,
    verified: true,
    done: true,
    solved,
    roundMisses,
    bilan: {
      score,
      total: rows.length,
      elapsedMs: now - state.startedAt,
      rows,
    },
    tip:
      score === rows.length
        ? "Série réussie."
        : `${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${rows.length}.`,
  };
}

export function formatTime(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m ? `${m} min ${r} s` : `${r} s`;
}

export function targetFromPoints(
  clientX: number,
  clientY: number,
  targets: Array<{ id: string; clientX: number; clientY: number }>,
  radius = HIT_RADIUS_PX,
): string | null {
  let best: string | null = null;
  let bestDist = radius;
  targets.forEach((t) => {
    const dist = Math.hypot(clientX - t.clientX, clientY - t.clientY);
    if (dist < bestDist) {
      bestDist = dist;
      best = t.id;
    }
  });
  return best;
}
