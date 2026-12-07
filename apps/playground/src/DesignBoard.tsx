import { useState } from "react";
import {
  Button,
  CategoryBadge,
  Chip,
  CollectionCard,
  CoursePointsList,
  EditorialHero,
  InteractiveSchema,
  KnowledgeSheet,
  ProgressPill,
  QuizView,
  SegmentedControl,
  SourcedField,
  SourcesBlock,
  type ExerciseMode,
} from "@pedagokit/sdk/ui";
import type { ViewportId } from "./App";

const DEMO_POINTS = [
  {
    level: "programme" as const,
    text: "Latin, commun, ordre, famille.",
    sourceIds: [],
  },
  {
    level: "sourcé" as const,
    text: "Fait déjà écrit dans la fiche — jamais inventé.",
    sourceIds: ["adw-1"],
  },
];

const DEMO_SOURCES = [
  {
    id: "adw-1",
    title: "Animal Diversity Web",
    publisher: "ADW",
    url: "https://animaldiversity.org/",
  },
];

const TOKEN_SWATCHES: { name: string; cssVar: string; hex: string }[] = [
  { name: "bg", cssVar: "--pk-bg", hex: "#F7F7F5" },
  { name: "surface", cssVar: "--pk-surface", hex: "#FFFFFF" },
  { name: "muted surface", cssVar: "--pk-surface-muted", hex: "#EFECE6" },
  { name: "ink", cssVar: "--pk-ink", hex: "#18181B" },
  { name: "muted", cssVar: "--pk-muted", hex: "#57534E" },
  { name: "border", cssVar: "--pk-border", hex: "#E2E0D8" },
  { name: "accent", cssVar: "--pk-accent", hex: "#334155" },
  { name: "ok", cssVar: "--pk-ok", hex: "#15803D" },
  { name: "ko", cssVar: "--pk-ko", hex: "#B91C1C" },
  { name: "warn", cssVar: "--pk-warn", hex: "#B45309" },
];

export function DesignBoard({ viewport }: { viewport: ViewportId }) {
  const compact = viewport === "mobile";
  const isPrint = viewport === "print";
  const [mode, setMode] = useState<ExerciseMode>("consulter");
  const [chipOn, setChipOn] = useState(true);
  const [selected, setSelected] = useState<number | null>(1);

  return (
    <div
      className={`flex h-full flex-col bg-pk-bg ${isPrint ? "pk-print-page" : ""}`}
    >
      <EditorialHero
        brand="Design System PedagoKit"
        tagline="Haute lisibilité pour fiches sourcées, QCM et schémas. Fond neutre pour ne jamais fausser photos ou calques."
        progress={<ProgressPill status="cours" />}
        actions={
          <>
            <Button block>Action primaire</Button>
            <Button variant="secondary" block>
              Secondaire
            </Button>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Button variant="ok" block>
                Correct
              </Button>
              <Button variant="ko" block>
                Incorrect
              </Button>
            </div>
          </>
        }
      />

      <div
        className={`flex flex-1 flex-col gap-6 overflow-auto ${
          compact ? "p-4" : "p-8"
        } ${viewport === "ipad" ? "md:grid md:grid-cols-2 md:gap-8" : ""}`}
      >
        <section>
          <h2 className="font-pk-display text-lg font-semibold">Tokens</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {TOKEN_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="overflow-hidden rounded-[var(--pk-radius-sm)] border border-pk-border bg-pk-surface shadow-pk-sm"
              >
                <div
                  className="h-12 border-b border-pk-border"
                  style={{ background: `var(${swatch.cssVar})` }}
                />
                <div className="px-2 py-1.5">
                  <p className="text-xs font-semibold">{swatch.name}</p>
                  <p className="font-mono text-[10px] text-pk-muted">
                    {swatch.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip active={chipOn} onClick={() => setChipOn((v) => !v)}>
              Filtre
            </Chip>
            <CategoryBadge label="cat-2" cat={2} />
            <ProgressPill status="acquis" />
            <ProgressPill status="revoir" />
          </div>
        </section>

        <section>
          <h2 className="font-pk-display text-lg font-semibold">
            Carte collection
          </h2>
          <div className="mt-3 max-w-xs">
            <CollectionCard
              title="Nom commun"
              subtitle="Genus species"
              categoryLabel="Ordre"
              categorySlot={2}
            />
          </div>
        </section>

        <section>
          <h2 className="font-pk-display text-lg font-semibold">
            QCM — 4 réponses
          </h2>
          <div className="mt-3 rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface">
            <QuizView
              modeLabel="Photo → nom"
              prompt="Quelle espèce ?"
              choices={["Réponse A", "Réponse B", "Réponse C", "Réponse D"]}
              selectedIndex={selected}
              correctIndex={1}
              hint="Contraste sourcé uniquement si disponible."
              onSelect={setSelected}
              stimulus={
                <div
                  style={{
                    width: "100%",
                    height: 140,
                    background:
                      "linear-gradient(160deg, var(--pk-surface-muted), var(--pk-accent-soft))",
                  }}
                />
              }
            />
          </div>
        </section>

        <section>
          <h2 className="font-pk-display text-lg font-semibold">
            Fiche · points de cours
          </h2>
          <div className="mt-3 rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface">
            <KnowledgeSheet
              title="Nom commun"
              subtitle="Genus species"
              badges={<CategoryBadge label="Passériformes" cat={5} />}
              coursePoints={DEMO_POINTS}
              sources={DEMO_SOURCES}
              fields={
                <div className="grid gap-3 sm:grid-cols-2">
                  <SourcedField label="Famille" value="Estrildidae" />
                  <SourcedField label="Longévité" value={null} />
                </div>
              }
            />
          </div>
        </section>

        <section className={viewport === "ipad" ? "md:col-span-2" : undefined}>
          <h2 className="font-pk-display text-lg font-semibold mb-3">
            Schéma interactif (chrome)
          </h2>
          <div
            className="rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface p-3"
            style={{ minHeight: 280 }}
          >
            <InteractiveSchema
              title="Squelette"
              mode={mode}
              onModeChange={setMode}
              legend={
                <div className="flex flex-wrap gap-2 no-print">
                  <Chip active>Violet</Chip>
                  <Chip>Bleu</Chip>
                  <Chip>Jaune</Chip>
                  <Chip>Rose</Chip>
                </div>
              }
              stage={
                <div
                  style={{
                    height: 160,
                    borderRadius: "var(--pk-radius-sm)",
                    background: "var(--pk-surface-muted)",
                    display: "grid",
                    placeItems: "center",
                    color: "var(--pk-muted)",
                    fontSize: "0.875rem",
                  }}
                >
                  Zone schéma (SVG fourni par l’app)
                </div>
              }
              tip="Glisse une étiquette sur un point, ou touche-la puis touche le point."
            />
          </div>
          <div className="mt-3">
            <SegmentedControl
              value={mode}
              options={[
                { value: "consulter", label: "Consulter" },
                { value: "entrainement", label: "Entraînement" },
                { value: "controle", label: "Contrôle" },
              ]}
              onChange={setMode}
            />
          </div>
        </section>

        {isPrint ? (
          <section className="border-t border-pk-border pt-4">
            <h2 className="font-pk-display text-lg font-semibold">
              Aperçu print A4
            </h2>
            <SourcesBlock sources={DEMO_SOURCES} />
            <CoursePointsList points={DEMO_POINTS} sources={DEMO_SOURCES} />
          </section>
        ) : null}
      </div>
    </div>
  );
}
