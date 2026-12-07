import type { ReactNode } from "react";
import type { ExerciseMode } from "../core/schema/exerciseMachine";
import { SegmentedControl } from "./SegmentedControl";
import { Button } from "./Button";
import { BilanSheet } from "./BilanSheet";
import type { Bilan } from "../core/schema/exerciseMachine";

const MODE_OPTIONS: { value: ExerciseMode; label: string }[] = [
  { value: "consulter", label: "Consulter" },
  { value: "entrainement", label: "Entraînement" },
  { value: "controle", label: "Contrôle" },
];

export type InteractiveSchemaProps = {
  title: string;
  mode: ExerciseMode;
  onModeChange: (mode: ExerciseMode) => void;
  /** Légende-filtre (chips calques). */
  legend?: ReactNode;
  /** Zone schéma (SVG / image + overlays). */
  stage: ReactNode;
  /** Réserve d’étiquettes (entraînement / contrôle). */
  reserve?: ReactNode;
  tip?: string;
  bilan?: Bilan | null;
  onReplayMisses?: () => void;
  onVerify?: () => void;
  onRecenter?: () => void;
  onPrint?: () => void;
};

/**
 * Chrome compact schéma (Sprint 07) : barre unique + stage + légende-filtre.
 * Le rendu SVG des labels reste fourni via `stage` par l’app.
 */
export function InteractiveSchema({
  title,
  mode,
  onModeChange,
  legend,
  stage,
  reserve,
  tip,
  bilan,
  onReplayMisses,
  onVerify,
  onRecenter,
  onPrint,
}: InteractiveSchemaProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        flex: 1,
        gap: "0.5rem",
        position: "relative",
      }}
    >
      <div
        className="no-print"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0.5rem",
          minHeight: 52,
        }}
      >
        <h2
          className="pk-display"
          style={{ margin: 0, fontSize: "1.05rem", flex: "1 1 auto" }}
        >
          {title}
        </h2>
        <SegmentedControl
          value={mode}
          options={MODE_OPTIONS}
          onChange={onModeChange}
          aria-label="Mode schéma"
        />
        {onRecenter ? (
          <Button variant="ghost" onClick={onRecenter} aria-label="Recentrer">
            Recentrer
          </Button>
        ) : null}
        {onPrint ? (
          <Button variant="ghost" onClick={onPrint} aria-label="Imprimer">
            Imprimer
          </Button>
        ) : null}
        {mode === "controle" && onVerify && !bilan ? (
          <Button variant="secondary" onClick={onVerify}>
            Vérifier
          </Button>
        ) : null}
      </div>
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>{stage}</div>
      {reserve}
      {legend}
      {tip ? (
        <p
          className="no-print"
          style={{ margin: 0, fontSize: "0.85rem", color: "var(--pk-muted)" }}
        >
          {tip}
        </p>
      ) : null}
      {bilan ? (
        <div
          className="no-print"
          style={{
            position: "absolute",
            inset: "auto 0.75rem 0.75rem",
            zIndex: 5,
          }}
        >
          <BilanSheet bilan={bilan} onReplay={onReplayMisses} />
        </div>
      ) : null}
    </div>
  );
}
