import { defaultStorage, type StorageLike } from "./storage";

export type SeriesSize = 10 | 20;

export type QuizItem = {
  id: string;
  /** Libellé affiché comme choix (ex. nom commun). */
  label: string;
  /** Catégorie pour pondérer les distracteurs (ex. ordre taxonomique). */
  category?: string;
};

export type QuizQuestion<T extends QuizItem = QuizItem> = {
  item: T;
  choices: string[];
  correctIndex: number;
};

export type QuizScore = {
  correct: number;
  answered: number;
};

export type QuizBilanRow = {
  id: string;
  text: string;
  correct: boolean;
  given: string;
  expected: string;
};

export type QuizBilan = {
  score: number;
  total: number;
  elapsedMs: number;
  rows: QuizBilanRow[];
};

export type QuizSessionState = {
  seriesSize: SeriesSize | null;
  seenIds: string[];
  missedIds: string[];
  focusIds: string[] | null;
  answeredInSeries: number;
  correctInSeries: number;
  startedAt: number;
  done: boolean;
  bilan: QuizBilan | null;
  cumulative: QuizScore;
};

export type QuizSessionAction =
  | {
      type: "START";
      seriesSize?: SeriesSize | null;
      focusIds?: string[] | null;
      now?: number;
      storage?: StorageLike;
      scoreKey?: string;
    }
  | {
      type: "ANSWER";
      itemId: string;
      itemLabel: string;
      choiceLabel: string;
      correct: boolean;
      now?: number;
      storage?: StorageLike;
      scoreKey?: string;
    }
  | {
      type: "FINISH";
      now?: number;
    }
  | {
      type: "REPLAY_MISSES";
      now?: number;
    }
  | {
      type: "RESET_SCORE";
      storage?: StorageLike;
      scoreKey?: string;
    };

export function shuffleInPlace<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function parseSeriesSize(raw: string | null): SeriesSize | null {
  if (raw === "10") return 10;
  if (raw === "20") return 20;
  return null;
}

export function loadQuizScore(
  scoreKey: string,
  storage: StorageLike = defaultStorage(),
): QuizScore {
  try {
    const raw = storage.getItem(scoreKey);
    if (!raw) return { correct: 0, answered: 0 };
    const parsed = JSON.parse(raw) as QuizScore;
    if (
      typeof parsed.correct !== "number" ||
      typeof parsed.answered !== "number"
    ) {
      return { correct: 0, answered: 0 };
    }
    return parsed;
  } catch {
    return { correct: 0, answered: 0 };
  }
}

export function saveQuizScore(
  scoreKey: string,
  score: QuizScore,
  storage: StorageLike = defaultStorage(),
): void {
  storage.setItem(scoreKey, JSON.stringify(score));
}

export function resetQuizScore(
  scoreKey: string,
  storage: StorageLike = defaultStorage(),
): void {
  storage.removeItem(scoreKey);
}

export type BuildQuizQuestionOptions<T extends QuizItem> = {
  items: T[];
  excludeIds?: string[];
  choiceCount?: number;
};

/**
 * Construit une question à N choix (défaut 4) avec distracteurs
 * préférant la même `category` que la cible.
 */
export function buildQuizQuestion<T extends QuizItem>(
  options: BuildQuizQuestionOptions<T>,
): QuizQuestion<T> | null {
  const choiceCount = options.choiceCount ?? 4;
  const distractorCount = choiceCount - 1;
  const excluded = new Set(options.excludeIds ?? []);
  const eligible = options.items.filter((item) => !excluded.has(item.id));

  if (eligible.length < 1) return null;

  const pickPool =
    eligible.length >= choiceCount ? eligible : eligible;
  const item = pickPool[Math.floor(Math.random() * pickPool.length)]!;

  const distractorPool = options.items.filter(
    (candidate) => candidate.id !== item.id,
  );
  const sameCategory = distractorPool.filter(
    (candidate) =>
      item.category && candidate.category === item.category,
  );
  const others = distractorPool.filter(
    (candidate) => candidate.category !== item.category,
  );

  const distractorSource = [
    ...shuffleInPlace([...sameCategory]),
    ...shuffleInPlace([...others]),
  ];
  const distractors: T[] = [];
  for (const candidate of distractorSource) {
    if (distractors.some((d) => d.label === candidate.label)) continue;
    distractors.push(candidate);
    if (distractors.length === distractorCount) break;
  }
  if (distractors.length < distractorCount) return null;

  const optionsList = shuffleInPlace([item, ...distractors]);
  const correctIndex = optionsList.findIndex((option) => option.id === item.id);

  return {
    item,
    choices: optionsList.map((option) => option.label),
    correctIndex,
  };
}

export function createQuizSessionState(
  scoreKey = "pedagokit.quiz.score",
  storage: StorageLike = defaultStorage(),
): QuizSessionState {
  return {
    seriesSize: null,
    seenIds: [],
    missedIds: [],
    focusIds: null,
    answeredInSeries: 0,
    correctInSeries: 0,
    startedAt: 0,
    done: false,
    bilan: null,
    cumulative: loadQuizScore(scoreKey, storage),
  };
}

export function quizSessionReducer(
  state: QuizSessionState,
  action: QuizSessionAction,
): QuizSessionState {
  switch (action.type) {
    case "START": {
      const scoreKey = action.scoreKey ?? "pedagokit.quiz.score";
      const storage = action.storage ?? defaultStorage();
      return {
        ...createQuizSessionState(scoreKey, storage),
        seriesSize: action.seriesSize ?? null,
        focusIds: action.focusIds ?? null,
        startedAt: action.now ?? Date.now(),
        cumulative: loadQuizScore(scoreKey, storage),
      };
    }
    case "ANSWER": {
      const scoreKey = action.scoreKey ?? "pedagokit.quiz.score";
      const storage = action.storage ?? defaultStorage();
      const seenIds = state.seenIds.includes(action.itemId)
        ? state.seenIds
        : [...state.seenIds, action.itemId];
      const missedIds = action.correct
        ? state.missedIds.filter((id) => id !== action.itemId)
        : state.missedIds.includes(action.itemId)
          ? state.missedIds
          : [...state.missedIds, action.itemId];

      let cumulative = state.cumulative;
      if (!state.seriesSize) {
        cumulative = {
          correct: cumulative.correct + (action.correct ? 1 : 0),
          answered: cumulative.answered + 1,
        };
        saveQuizScore(scoreKey, cumulative, storage);
      }

      const answeredInSeries = state.answeredInSeries + 1;
      const correctInSeries =
        state.correctInSeries + (action.correct ? 1 : 0);

      let next: QuizSessionState = {
        ...state,
        seenIds,
        missedIds,
        answeredInSeries,
        correctInSeries,
        cumulative,
      };

      const seriesDone =
        state.seriesSize !== null && answeredInSeries >= state.seriesSize;
      const focusDone =
        Boolean(state.focusIds?.length) &&
        state.focusIds!.every((id) => seenIds.includes(id));

      if (seriesDone || focusDone) {
        next = quizSessionReducer(next, {
          type: "FINISH",
          now: action.now,
        });
      }
      return next;
    }
    case "FINISH": {
      const rows: QuizBilanRow[] = state.seenIds.map((id) => {
        const missed = state.missedIds.includes(id);
        return {
          id,
          text: id,
          correct: !missed,
          given: missed ? "(erreur)" : id,
          expected: id,
        };
      });
      return {
        ...state,
        done: true,
        bilan: {
          score: state.correctInSeries,
          total: state.answeredInSeries,
          elapsedMs: (action.now ?? Date.now()) - state.startedAt,
          rows,
        },
      };
    }
    case "REPLAY_MISSES": {
      if (!state.missedIds.length) return state;
      return {
        ...createQuizSessionState(),
        seriesSize: null,
        focusIds: [...state.missedIds],
        startedAt: action.now ?? Date.now(),
        cumulative: state.cumulative,
      };
    }
    case "RESET_SCORE": {
      const scoreKey = action.scoreKey ?? "pedagokit.quiz.score";
      const storage = action.storage ?? defaultStorage();
      resetQuizScore(scoreKey, storage);
      return { ...state, cumulative: { correct: 0, answered: 0 } };
    }
    default:
      return state;
  }
}

/** Prochaine cible en tenant compte de l’exclusion et du focus « ratées ». */
export function nextQuizExcludeIds(state: QuizSessionState): string[] {
  if (state.focusIds?.length) {
    return state.seenIds.filter((id) => state.focusIds!.includes(id));
  }
  return state.seenIds;
}

export function filterQuizPool<T extends QuizItem>(
  items: T[],
  state: QuizSessionState,
): T[] {
  if (state.focusIds?.length) {
    const focus = new Set(state.focusIds);
    return items.filter((item) => focus.has(item.id));
  }
  return items;
}
