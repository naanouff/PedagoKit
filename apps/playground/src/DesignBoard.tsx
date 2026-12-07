import type { ViewportId } from "./App";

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

const CAT_SWATCHES = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function DesignBoard({ viewport }: { viewport: ViewportId }) {
  const compact = viewport === "mobile";
  const isPrint = viewport === "print";

  return (
    <div
      className={`flex h-full flex-col bg-pk-bg ${
        isPrint ? "pk-print-page" : ""
      }`}
    >
      <section
        className={`border-b border-pk-border bg-pk-surface ${
          compact ? "px-4 py-5" : "px-8 py-7"
        }`}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-pk-muted">
          Éditorial épuré
        </p>
        <h1
          className={`font-pk-display mt-1 font-semibold tracking-tight ${
            compact ? "text-2xl" : "text-3xl"
          }`}
        >
          Design System PedagoKit
        </h1>
        <p className={`mt-2 max-w-prose text-pk-muted ${compact ? "text-sm" : "text-base"}`}>
          Haute lisibilité pour fiches sourcées, QCM et schémas. Fond neutre pour
          ne jamais fausser photos ou calques anatomiques.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex min-h-tap items-center justify-center rounded-[var(--pk-radius)] border border-pk-border-strong bg-pk-ink px-4 text-sm font-semibold text-pk-surface"
          >
            Action primaire
          </button>
          <button
            type="button"
            className="inline-flex min-h-tap items-center justify-center rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface px-4 text-sm font-semibold text-pk-ink shadow-pk-sm"
          >
            Secondaire
          </button>
          <button
            type="button"
            className="inline-flex min-h-tap items-center justify-center rounded-[var(--pk-radius)] border border-pk-ok bg-pk-surface px-4 text-sm font-semibold text-pk-ok"
          >
            Correct
          </button>
          <button
            type="button"
            className="inline-flex min-h-tap items-center justify-center rounded-[var(--pk-radius)] border border-pk-ko bg-pk-surface px-4 text-sm font-semibold text-pk-ko"
          >
            Incorrect
          </button>
        </div>
      </section>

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
                  title={swatch.hex}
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
            {CAT_SWATCHES.map((n) => (
              <span
                key={n}
                className="inline-flex min-h-8 items-center rounded-full px-3 text-xs font-semibold text-white"
                style={{ background: `var(--pk-cat-${n})` }}
              >
                cat-{n}
              </span>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-pk-display text-lg font-semibold">Typographie</h2>
          <div className="mt-3 space-y-3 rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface p-4 shadow-pk-sm">
            <p className="font-pk-display text-2xl font-semibold tracking-tight">
              Plus Jakarta Sans — titres
            </p>
            <p className="text-base leading-relaxed">
              Source Sans 3 — corps de lecture pour fiches et consignes.{" "}
              <em>Nom scientifique en italique</em>. Score{" "}
              <span className="tabular-nums font-semibold">12 / 20</span>.
            </p>
            <p className="text-sm text-pk-muted">
              Texte secondaire · sources · légendes · « Non documenté »
            </p>
          </div>
        </section>

        <section>
          <h2 className="font-pk-display text-lg font-semibold">
            Carte collection
          </h2>
          <article className="mt-3 overflow-hidden rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface shadow-pk-sm">
            <div
              className="aspect-[3/4] max-h-56 w-full"
              style={{
                background:
                  "linear-gradient(160deg, var(--pk-surface-muted), var(--pk-accent-soft))",
              }}
              aria-hidden
            />
            <div className="border-t border-pk-border px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">Nom commun</p>
                  <p className="text-sm italic text-pk-muted">
                    Genus species
                  </p>
                </div>
                <span
                  className="rounded-full px-2.5 py-1 text-xs font-semibold text-white"
                  style={{ background: "var(--pk-cat-2)" }}
                >
                  Ordre
                </span>
              </div>
            </div>
          </article>
        </section>

        <section>
          <h2 className="font-pk-display text-lg font-semibold">
            QCM — 4 réponses
          </h2>
          <div className="mt-3 space-y-2 rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface p-4 shadow-pk-sm">
            <p className="text-sm text-pk-muted">Photo → nom</p>
            <p className="font-semibold">Quelle espèce ?</p>
            {["Réponse A", "Réponse B", "Réponse C", "Réponse D"].map(
              (label, i) => (
                <button
                  key={label}
                  type="button"
                  className={`flex min-h-tap w-full items-center rounded-[var(--pk-radius-sm)] border px-3 text-left text-sm font-semibold ${
                    i === 1
                      ? "border-pk-ok bg-pk-surface text-pk-ok"
                      : i === 0
                        ? "border-pk-ko bg-pk-surface text-pk-ko"
                        : "border-pk-border bg-pk-bg text-pk-ink"
                  }`}
                >
                  {label}
                </button>
              ),
            )}
            <p className="pt-1 text-sm text-pk-ok">
              Correct — contraste sourcé uniquement si disponible.
            </p>
          </div>
        </section>

        <section className={viewport === "ipad" ? "md:col-span-2" : undefined}>
          <h2 className="font-pk-display text-lg font-semibold">
            Fiche · points de cours
          </h2>
          <div className="mt-3 rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface p-4 shadow-pk-sm">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-pk-muted">
                  Famille
                </dt>
                <dd className="mt-0.5 font-semibold">Estrildidae</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-pk-muted">
                  Longévité
                </dt>
                <dd className="mt-0.5 text-pk-muted">Non documenté</dd>
              </div>
            </dl>
            <ul className="mt-4 space-y-2 border-l-2 border-pk-accent pl-3">
              <li className="text-sm">
                <span className="mr-2 inline-block rounded bg-pk-accent-soft px-1.5 py-0.5 text-[10px] font-bold uppercase text-pk-accent">
                  Programme
                </span>
                Latin, commun, ordre, famille.
              </li>
              <li className="text-sm">
                <span className="mr-2 inline-block rounded bg-pk-surface-muted px-1.5 py-0.5 text-[10px] font-bold uppercase text-pk-muted">
                  Sourcé
                </span>
                Fait déjà écrit dans la fiche — jamais inventé.
              </li>
            </ul>
            <div className="mt-4 border-t border-pk-border pt-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-pk-muted">
                Sources
              </h3>
              <p className="mt-1 text-sm">
                <span className="font-semibold">ADW</span> — Animal Diversity Web
              </p>
            </div>
          </div>
        </section>

        {isPrint ? (
          <section className="border-t border-pk-border pt-4">
            <h2 className="font-pk-display text-lg font-semibold">
              Aperçu print A4
            </h2>
            <p className="mt-1 text-sm text-pk-muted">
              Fond blanc forcé, chrome `.no-print` masqué, gabarit 297×210 mm.
            </p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
