import type { ReactNode } from "react";
import { Button } from "./Button";

export type QuizViewProps = {
  prompt: string;
  modeLabel?: string;
  stimulus?: ReactNode;
  choices: string[];
  /** Index choisi ; null = pas encore répondu. */
  selectedIndex: number | null;
  correctIndex?: number | null;
  disabled?: boolean;
  hint?: string | null;
  onSelect: (index: number) => void;
  progressLabel?: string;
  footer?: ReactNode;
};

export function QuizView({
  prompt,
  modeLabel,
  stimulus,
  choices,
  selectedIndex,
  correctIndex = null,
  disabled = false,
  hint,
  onSelect,
  progressLabel,
  footer,
}: QuizViewProps) {
  const answered = selectedIndex !== null;
  const isCorrect =
    answered && correctIndex !== null && selectedIndex === correctIndex;

  return (
    <div className="pk-quiz">
      {progressLabel ? (
        <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--pk-muted)" }}>
          {progressLabel}
        </p>
      ) : null}
      {modeLabel ? (
        <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--pk-muted)" }}>
          {modeLabel}
        </p>
      ) : null}
      <p style={{ margin: 0, fontWeight: 700 }}>{prompt}</p>
      {stimulus ? <div className="pk-quiz__stimulus">{stimulus}</div> : null}
      <div className="pk-quiz__choices" role="group" aria-label="Réponses">
        {choices.map((choice, index) => {
          let variant: "secondary" | "ok" | "ko" = "secondary";
          if (answered && correctIndex !== null) {
            if (index === correctIndex) variant = "ok";
            else if (index === selectedIndex) variant = "ko";
          }
          return (
            <Button
              key={`${index}-${choice}`}
              variant={variant}
              block
              disabled={disabled || answered}
              onClick={() => onSelect(index)}
            >
              {choice}
            </Button>
          );
        })}
      </div>
      {answered ? (
        <div
          className={`pk-quiz__feedback ${isCorrect ? "pk-quiz__feedback--ok" : "pk-quiz__feedback--ko"}`}
          role="status"
        >
          {isCorrect ? "Correct." : "Incorrect."}
          {!isCorrect && correctIndex !== null
            ? ` Bonne réponse : ${choices[correctIndex]}`
            : null}
          {hint ? (
            <p style={{ margin: "0.35rem 0 0", color: "var(--pk-muted)" }}>
              {hint}
            </p>
          ) : null}
        </div>
      ) : null}
      {footer}
    </div>
  );
}
