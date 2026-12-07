export type CategoryBadgeProps = {
  label: string;
  /** Slot 1–8 → `--pk-cat-N`, sinon accent. */
  cat?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  className?: string;
};

export function CategoryBadge({
  label,
  cat,
  className = "",
}: CategoryBadgeProps) {
  const style = cat
    ? ({ background: `var(--pk-cat-${cat})` } as const)
    : undefined;
  return (
    <span
      className={`pk-badge${cat ? " pk-badge--cat" : ""}${className ? ` ${className}` : ""}`}
      style={style}
    >
      {label}
    </span>
  );
}
