import type { ReactNode } from "react";
import { CategoryBadge } from "./CategoryBadge";

export type CollectionCardProps = {
  href?: string;
  title: string;
  subtitle?: string;
  imageSrc?: string;
  imageAlt?: string;
  categoryLabel?: string;
  categorySlot?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  media?: ReactNode;
  onClick?: () => void;
};

export function CollectionCard({
  href,
  title,
  subtitle,
  imageSrc,
  imageAlt = "",
  categoryLabel,
  categorySlot,
  media,
  onClick,
}: CollectionCardProps) {
  const body = (
    <>
      {media ??
        (imageSrc ? (
          <img className="pk-card__media" src={imageSrc} alt={imageAlt} />
        ) : (
          <div className="pk-card__media" aria-hidden />
        ))}
      <div className="pk-card__body">
        <div>
          <p className="pk-card__title">{title}</p>
          {subtitle ? <p className="pk-card__subtitle">{subtitle}</p> : null}
        </div>
        {categoryLabel ? (
          <CategoryBadge label={categoryLabel} cat={categorySlot} />
        ) : null}
      </div>
    </>
  );

  if (href) {
    return (
      <a className="pk-card" href={href} onClick={onClick}>
        {body}
      </a>
    );
  }

  return (
    <article className="pk-card" onClick={onClick}>
      {body}
    </article>
  );
}
