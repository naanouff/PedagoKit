import { useState } from "react";
import { getPedagoKitMeta } from "@pedagokit/sdk";
import { AppShell } from "@pedagokit/sdk/ui";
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
    <AppShell
      brand={
        <span>
          PedagoKit
          <span
            style={{
              display: "block",
              fontSize: "0.75rem",
              fontWeight: 500,
              color: "var(--pk-muted)",
            }}
          >
            {meta.design} · v{meta.version}
          </span>
        </span>
      }
      pathname="/"
      nav={[
        { href: "/", label: "Playground", end: true },
        { href: "#tokens", label: "Tokens" },
        { href: "#components", label: "UI" },
      ]}
      bottomNav={[
        { href: "/", label: "Accueil", end: true },
        { href: "#tokens", label: "Tokens" },
        { href: "#components", label: "UI" },
      ]}
      hideChrome={viewport === "print"}
    >
      <div className="no-print mx-auto flex max-w-[1400px] flex-wrap items-center justify-end gap-2 px-4 py-3">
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

      <main className="mx-auto flex max-w-[1400px] justify-center px-4 pb-6">
        <div
          className={`overflow-hidden border border-pk-border bg-pk-surface shadow-pk-sm ${
            viewport === "print" ? "rounded-none" : "rounded-[20px]"
          }`}
          style={{
            width: `min(100%, ${frame.width}px)`,
            minHeight: frame.height,
          }}
        >
          <DesignBoard viewport={viewport} />
        </div>
      </main>
    </AppShell>
  );
}
