import type { CoursePoint, SourceRef } from "../core/content";
import { shortSourceLabel } from "../core/content";

export type CoursePointsListProps = {
  points: CoursePoint[];
  sources?: SourceRef[];
};

function formatSourceIds(
  ids: string[],
  sourceById: Map<string, SourceRef>,
): string {
  if (!ids.length) return "";
  const labels = ids.map((id) => shortSourceLabel(sourceById.get(id), id));
  return [...new Set(labels)].join(" · ");
}

export function CoursePointsList({
  points,
  sources = [],
}: CoursePointsListProps) {
  if (!points.length) return null;
  const sourceById = new Map(sources.map((s) => [s.id, s]));

  return (
    <ul className="pk-points">
      {points.map((point, index) => {
        const srcLine =
          point.level === "sourcé"
            ? formatSourceIds(point.sourceIds, sourceById)
            : "";
        const badgeClass =
          point.level === "programme"
            ? "pk-points__badge"
            : "pk-points__badge pk-points__badge--source";
        return (
          <li key={`${point.level}-${index}`}>
            <span className={badgeClass}>
              {point.level === "programme" ? "Programme" : "Sourcé"}
            </span>
            <span>
              {point.text}
              {srcLine ? (
                <span className="pk-points__src">{srcLine}</span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
