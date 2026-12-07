import { describe, expect, it } from "vitest";
import {
  foldSearch,
  shortSourceLabel,
  validateSourcedRecord,
  SourcedContentError,
} from "./content";

describe("validateSourcedRecord", () => {
  it("accepts empty optional fields", () => {
    expect(() => validateSourcedRecord({})).not.toThrow();
  });

  it("rejects non-empty section without sources", () => {
    expect(() =>
      validateSourcedRecord({
        sections: [{ text: "Habitat tropical", sourceIds: [], label: "Habitat" }],
      }),
    ).toThrow(SourcedContentError);
  });

  it("rejects sourced course points without sourceIds", () => {
    expect(() =>
      validateSourcedRecord({
        coursePoints: [
          { level: "sourcé", text: "Fait", sourceIds: [] },
        ],
      }),
    ).toThrow(/sourceIds/);
  });

  it("allows programme points without sourceIds", () => {
    expect(() =>
      validateSourcedRecord({
        coursePoints: [
          { level: "programme", text: "Ordre Passériformes", sourceIds: [] },
        ],
      }),
    ).not.toThrow();
  });

  it("rejects more than 5 course points", () => {
    const points = Array.from({ length: 6 }, (_, i) => ({
      level: "programme" as const,
      text: `Point ${i}`,
      sourceIds: [],
    }));
    expect(() => validateSourcedRecord({ coursePoints: points })).toThrow(
      /Trop de points/,
    );
  });
});

describe("foldSearch", () => {
  it("folds case and accents", () => {
    expect(foldSearch("Éstrildidé")).toBe("estrildide");
  });
});

describe("shortSourceLabel", () => {
  it("maps known publishers", () => {
    expect(
      shortSourceLabel(
        { id: "adw-1", title: "Animal Diversity Web", publisher: "ADW" },
        "adw-1",
      ),
    ).toBe("ADW");
  });
});
