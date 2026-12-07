/**
 * Domaine pur — Phase 2 : content, progress, quiz, schema, browse.
 * Smoke export pour valider le build Phase 1.
 */

export type CoursePointLevel = "programme" | "sourcé";

export type ProgressStatus = "" | "acquis" | "cours" | "revoir";

/** Placeholder Phase 1 — API réelle en Phase 2. */
export const CORE_MODULES_PLANNED = [
  "content",
  "progress",
  "quiz",
  "schema",
  "browse",
] as const;
