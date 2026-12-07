import type { ReactNode } from "react";

export const EMPTY_FIELD_LABEL = "Non documenté";

export type SourcedFieldProps = {
  label: string;
  value?: ReactNode | null;
};

export function SourcedField({ label, value }: SourcedFieldProps) {
  const empty = value === null || value === undefined || value === "";
  return (
    <dl className="pk-field">
      <dt>{label}</dt>
      <dd className={empty ? "is-empty" : undefined}>
        {empty ? EMPTY_FIELD_LABEL : value}
      </dd>
    </dl>
  );
}
