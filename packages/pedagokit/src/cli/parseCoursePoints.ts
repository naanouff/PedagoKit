import type { CoursePoint, CoursePointLevel } from "../core/content";

const POINT_RE =
  /^[-*]\s+\*\*\[(programme|sourcé)\]\*\*\s+(.+?)\s*$/u;

/**
 * Parse les puces « Points de cours » d’une fiche Markdown.
 * Ne valide pas les sourceIds (à brancher côté app / validateSourcedRecord).
 */
export function parseCoursePoints(markdownBlock: string): CoursePoint[] {
  const points: CoursePoint[] = [];
  for (const line of markdownBlock.split(/\r?\n/)) {
    const m = line.trim().match(POINT_RE);
    if (!m) continue;
    const level = m[1] as CoursePointLevel;
    const text = m[2]!.trim();
    if (!text) continue;
    points.push({ level, text, sourceIds: [] });
  }
  return points;
}

/**
 * Extrait le corps sous un titre `## …` jusqu’au prochain `##`.
 * Attention : ne pas utiliser `$` avec le flag `m` (fin de chaque ligne).
 */
export function extractSection(
  markdown: string,
  heading: string,
): string | null {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `(?:^|\\n)##\\s+${escaped}\\s*\\r?\\n([\\s\\S]*?)(?=\\n##\\s+|$)`,
  );
  const m = markdown.match(re);
  return m ? m[1]!.trim() : null;
}
