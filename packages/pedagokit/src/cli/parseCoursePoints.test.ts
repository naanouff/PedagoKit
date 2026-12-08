import { describe, expect, it } from "vitest";
import { extractSection, parseCoursePoints } from "./parseCoursePoints";

describe("parseCoursePoints", () => {
  it("parses programme and sourcé bullets", () => {
    const block = `
- **[programme]** Ordre Passériformes, famille Estrildidae.
- **[sourcé]** Bec conique adapté aux graines.
- ignore this
`;
    const points = parseCoursePoints(block);
    expect(points).toHaveLength(2);
    expect(points[0]).toEqual({
      level: "programme",
      text: "Ordre Passériformes, famille Estrildidae.",
      sourceIds: [],
    });
    expect(points[1]?.level).toBe("sourcé");
  });
});

describe("extractSection", () => {
  it("returns body until next heading", () => {
    const md = `# Titre

## Points de cours à retenir

- **[programme]** A

## Sources

- src
`;
    const section = extractSection(md, "Points de cours à retenir");
    expect(section).toContain("**[programme]** A");
    expect(section).not.toContain("## Sources");
  });

  it("keeps multi-line tables (not only the first row)", () => {
    const md = `## Identité

| Champ | Valeur | Source |
|-------|--------|--------|
| Nom scientifique | Agapornis fischeri | bac-pro-tcva-liste |
| Nom commun | Inséparable de Fischer | bac-pro-tcva-liste |

## Description

Texte.
`;
    const section = extractSection(md, "Identité");
    expect(section).toContain("Nom scientifique");
    expect(section).toContain("Nom commun");
    expect(section).not.toContain("## Description");
  });
});
