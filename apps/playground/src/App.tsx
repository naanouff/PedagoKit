import { useState } from "react";
import { getPedagoKitMeta } from "@pedagokit/sdk";
import { DesignBoard } from "./DesignBoard";

export type ViewportId = "mobile" | "ipad" | "print";

const VIEWPORTS: {
  id: ViewportId;
  label: string;
  width: number;
  height: number;
}[] = [
  { id: "mobile", label: "Mobile 390×844", width: 390, height: 844 },
  { id: "ipad", label: "iPad 1180×820", width: 1180, height: 820 },
  { id: "print", label: "Print A4", width: 1123, height: 794 },
];

export default function App() {
  const [viewport, setViewport] = useState<ViewportId>("mobile");
  const meta = getPedagoKitMeta();
  const frame = VIEWPORTS.find((v) => v.id === viewport)!;

  return (
    <div className="min-h-dvh bg-pk-bg text-pk-ink">
      <header className="no-print sticky top-0 z-20 border-b border-pk-border bg-pk-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-pk-display text-lg font-semibold tracking-tight">
              PedagoKit
            </p>
            <p className="text-sm text-pk-muted">
              Playground · {meta.design} · v{meta.version}
            </p>
          </div>
          <div
            className="inline-flex flex-wrap gap-1 rounded-[var(--pk-radius)] border border-pk-border bg-pk-surface-muted p-1"
            role="group"
            aria-label="Viewport"
          >
            {VIEWPORTS.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={viewport === v.id}
                className={`min-h-tap rounded-[var(--pk-radius-sm)] px-3 text-sm font-semibold ${
                  viewport === v.id
                    ? "bg-pk-ink text-pk-surface"
                    : "text-pk-muted hover:bg-pk-surface"
                }`}
                onClick={() => setViewport(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1400px] justify-center px-4 py-6">
        <div
          className={`overflow-hidden border border-pk-border bg-pk-surface shadow-pk-sm ${
            viewport === "print"
              ? "rounded-none"
              : "rounded-[20px]"
          }`}
          style={{
            width: `min(100%, ${frame.width}px)`,
            minHeight: frame.height,
          }}
        >
          <DesignBoard viewport={viewport} />
        </div>
      </main>
    </div>
  );
}
