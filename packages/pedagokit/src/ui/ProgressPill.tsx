import type { ProgressStatus } from "../core/progress";
import { STATUS_LABEL } from "../core/progress";

export type ProgressPillProps = {
  status: ProgressStatus;
  className?: string;
};

export function ProgressPill({ status, className = "" }: ProgressPillProps) {
  if (!status) return null;
  return (
    <span
      className={`pk-progress pk-progress--${status}${className ? ` ${className}` : ""}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
