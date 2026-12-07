export type CoursePointLevel = "programme" | "sourcé";

export type SheetStatus = "liste_seule" | "partielle" | "complete";

export type SourceRef = {
  id: string;
  title: string;
  publisher?: string;
  year?: string;
  url?: string;
  note?: string;
};

export type SourcedText = {
  text: string;
  /** Obligatoire dès que `text` est non vide. */
  sourceIds: string[];
  label?: string;
};

export type CoursePoint = {
  level: CoursePointLevel;
  text: string;
  sourceIds: string[];
};

export type ValidateSourcedOptions = {
  maxCoursePoints?: number;
};

export class SourcedContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SourcedContentError";
  }
}

/** Lève si un texte non vide n’a pas de source, ou si trop de points de cours. */
export function validateSourcedRecord(
  input: {
    sections?: SourcedText[];
    coursePoints?: CoursePoint[];
  },
  options: ValidateSourcedOptions = {},
): void {
  const max = options.maxCoursePoints ?? 5;
  for (const section of input.sections ?? []) {
    if (section.text.trim() && section.sourceIds.length === 0) {
      throw new SourcedContentError(
        `Section sans sourceIds: « ${section.label ?? section.text.slice(0, 40)} »`,
      );
    }
  }
  const points = input.coursePoints ?? [];
  if (points.length > max) {
    throw new SourcedContentError(
      `Trop de points de cours (${points.length} > ${max})`,
    );
  }
  for (const point of points) {
    if (!point.text.trim()) {
      throw new SourcedContentError("Point de cours vide");
    }
    if (point.level === "sourcé" && point.sourceIds.length === 0) {
      throw new SourcedContentError(
        `Point [sourcé] sans sourceIds: « ${point.text.slice(0, 40)} »`,
      );
    }
  }
}

/** Recherche tolérante : casse + accents. */
export function foldSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

/** Libellé court pour l’élève (pas l’id technique). */
export function shortSourceLabel(
  source: SourceRef | undefined,
  fallbackId: string,
): string {
  if (!source) return fallbackId;
  const blob = `${source.id} ${source.title} ${source.publisher ?? ""}`;
  if (/birdlife/i.test(blob)) return "BirdLife";
  if (/\badw\b|animal diversity/i.test(blob)) return "ADW";
  if (/bac-pro|tcva/i.test(blob)) return "Programme";
  if (/^media-|xeno-canto|commons/i.test(blob)) return "Média";
  if (source.publisher?.trim()) {
    return source.publisher.replace(/\s*International\s*$/i, "").trim();
  }
  const head = source.title.split(/[—–|:(-]/)[0]?.trim();
  return head && head.length <= 28 ? head : fallbackId;
}
