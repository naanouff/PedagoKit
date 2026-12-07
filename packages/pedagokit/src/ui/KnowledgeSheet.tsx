import type { ReactNode } from "react";
import type { CoursePoint, SourceRef } from "../core/content";
import { CoursePointsList } from "./CoursePointsList";
import { SourcesBlock } from "./SourcesBlock";

export type KnowledgeSheetProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  badges?: ReactNode;
  media?: ReactNode;
  fields?: ReactNode;
  coursePoints?: CoursePoint[];
  sources?: SourceRef[];
  children?: ReactNode;
  footer?: ReactNode;
};

export function KnowledgeSheet({
  title,
  subtitle,
  badges,
  media,
  fields,
  coursePoints,
  sources = [],
  children,
  footer,
}: KnowledgeSheetProps) {
  return (
    <article className="pk-sheet">
      <header>
        <h1
          className="pk-display"
          style={{ margin: 0, fontSize: "1.5rem", letterSpacing: "-0.02em" }}
        >
          {title}
        </h1>
        {subtitle ? (
          <p style={{ margin: "0.25rem 0 0", fontStyle: "italic", color: "var(--pk-muted)" }}>
            {subtitle}
          </p>
        ) : null}
        {badges ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.65rem" }}>
            {badges}
          </div>
        ) : null}
      </header>
      {coursePoints?.length ? (
        <section aria-label="Points de cours">
          <CoursePointsList points={coursePoints} sources={sources} />
        </section>
      ) : null}
      {media}
      {fields}
      {children}
      {sources.length ? <SourcesBlock sources={sources} /> : null}
      {footer}
    </article>
  );
}
