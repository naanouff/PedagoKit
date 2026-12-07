import type { ReactNode } from "react";

export type PrintSchemaFrameProps = {
  title: string;
  children: ReactNode;
  landscape?: boolean;
};

/** Cadre A4 print ; couple avec `print.css` et `.pk-print-page`. */
export function PrintSchemaFrame({
  title,
  children,
  landscape = true,
}: PrintSchemaFrameProps) {
  return (
    <section
      className="pk-print-page"
      style={{
        width: landscape ? "min(297mm, 100%)" : "min(210mm, 100%)",
        padding: "8mm 10mm",
        background: "#fff",
        color: "#000",
        breakAfter: "page",
      }}
    >
      <h1
        style={{
          margin: "0 0 6mm",
          fontFamily: "var(--pk-font-display)",
          fontSize: "14pt",
        }}
      >
        {title}
      </h1>
      {children}
    </section>
  );
}
