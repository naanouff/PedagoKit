import type { ReactNode } from "react";

export type EditorialHeroProps = {
  brand: ReactNode;
  tagline: ReactNode;
  actions?: ReactNode;
  progress?: ReactNode;
};

export function EditorialHero({
  brand,
  tagline,
  actions,
  progress,
}: EditorialHeroProps) {
  return (
    <section className="pk-hero">
      <h1 className="pk-hero__brand">{brand}</h1>
      <p className="pk-hero__tagline">{tagline}</p>
      {progress ? <div className="pk-hero__progress">{progress}</div> : null}
      {actions ? <div className="pk-hero__actions">{actions}</div> : null}
    </section>
  );
}
