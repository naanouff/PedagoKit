import type { ReactNode } from "react";

export type ArticleSectionProps = {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
};

export function ArticleSection({
  title,
  children,
  actions,
}: ArticleSectionProps) {
  return (
    <section
      style={{
        border: "var(--pk-stroke) solid var(--pk-border)",
        borderRadius: "var(--pk-radius)",
        background: "var(--pk-surface)",
        padding: "1rem",
        boxShadow: "var(--pk-shadow-sm)",
      }}
    >
      <h2
        className="pk-display"
        style={{ margin: "0 0 0.5rem", fontSize: "1.15rem" }}
      >
        {title}
      </h2>
      <div style={{ color: "var(--pk-ink)", lineHeight: 1.5 }}>{children}</div>
      {actions ? (
        <div style={{ marginTop: "0.85rem", display: "grid", gap: "0.5rem" }}>
          {actions}
        </div>
      ) : null}
    </section>
  );
}
