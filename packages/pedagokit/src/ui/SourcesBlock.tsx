import type { SourceRef } from "../core/content";
import { shortSourceLabel } from "../core/content";

export type SourcesBlockProps = {
  sources: SourceRef[];
  title?: string;
};

export function SourcesBlock({
  sources,
  title = "Sources",
}: SourcesBlockProps) {
  if (!sources.length) return null;
  return (
    <div className="pk-sources">
      <h4>{title}</h4>
      <ul>
        {sources.map((source) => (
          <li key={source.id}>
            <strong>{shortSourceLabel(source, source.id)}</strong>
            {" — "}
            {source.url ? (
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>
            ) : (
              source.title
            )}
            {source.note ? ` (${source.note})` : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
