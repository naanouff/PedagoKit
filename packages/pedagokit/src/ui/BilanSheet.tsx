import type { ReactNode } from "react";
import { formatTime, type Bilan } from "../core/schema/exerciseMachine";
import type { QuizBilan } from "../core/quiz";
import { Button } from "./Button";

export type BilanSheetProps = {
  title?: string;
  bilan: Bilan | QuizBilan;
  onReplay?: () => void;
  replayLabel?: string;
  footer?: ReactNode;
};

export function BilanSheet({
  title = "Bilan",
  bilan,
  onReplay,
  replayLabel = "Rejouer les ratées",
  footer,
}: BilanSheetProps) {
  const hasMisses = bilan.rows.some((row) => !row.correct);
  return (
    <div className="pk-bilan" role="status">
      <h3>{title}</h3>
      <p className="pk-bilan__score">
        {bilan.score} / {bilan.total}
      </p>
      <p style={{ margin: "0.25rem 0 0", color: "var(--pk-muted)", fontSize: "0.875rem" }}>
        {formatTime(bilan.elapsedMs)}
      </p>
      <ol>
        {bilan.rows.map((row) => (
          <li key={row.id} className={row.correct ? undefined : "is-ko"}>
            {row.text}
            {!row.correct && row.given
              ? ` — donné : ${row.given}`
              : null}
          </li>
        ))}
      </ol>
      {onReplay && hasMisses ? (
        <div style={{ marginTop: "0.85rem" }}>
          <Button variant="secondary" block onClick={onReplay}>
            {replayLabel}
          </Button>
        </div>
      ) : null}
      {footer}
    </div>
  );
}
