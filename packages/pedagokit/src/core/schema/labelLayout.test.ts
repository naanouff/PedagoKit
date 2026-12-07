import { describe, expect, it } from "vitest";
import {
  detectLayers,
  fitConfig,
  labelStyle,
  layoutColumns,
  normalizeLabel,
  schemaConfig,
  styleAppearance,
} from "./labelLayout";
import type { Label, Schema } from "./types";

const baseSchema: Schema = {
  image: "/fonds/squelette-entier.png",
  imageWidth: 1024,
  imageHeight: 572,
  margin: 300,
  labels: [],
};

describe("schemaConfig", () => {
  it("builds viewBox from image size and margin", () => {
    const cfg = schemaConfig(baseSchema);
    expect(cfg.imageWidth).toBe(1024);
    expect(cfg.imageHeight).toBe(572);
    expect(cfg.margin).toBe(300);
    expect(cfg.viewW).toBe(1024 + 2 * 300 + 40);
    expect(cfg.viewH).toBe(572 + 40);
    expect(cfg.viewBox).toBe(`${-300 - 20} ${-20} ${cfg.viewW} ${cfg.viewH}`);
  });
});

describe("normalizeLabel", () => {
  const cfg = schemaConfig(baseSchema);

  it("keeps pixel coordinates", () => {
    const n = normalizeLabel(
      { id: "a", text: "A", x: 290, y: 110, color: "violet" },
      cfg,
    );
    expect(n.x).toBe(290);
    expect(n.y).toBe(110);
    expect(n.style).toBe("violet");
    expect(n.side).toBe("left");
  });

  it("scales percent coordinates when both <= 100", () => {
    const n = normalizeLabel({ id: "a", text: "A", x: 50, y: 25 }, cfg);
    expect(n.x).toBe(512);
    expect(n.y).toBe(143);
  });

  it("honors explicit side", () => {
    const n = normalizeLabel(
      { id: "a", text: "A", x: 100, y: 200, side: "right", style: "ink" },
      cfg,
    );
    expect(n.side).toBe("right");
    expect(n.style).toBe("ink");
  });
});

describe("labelStyle", () => {
  it("prefers style over color", () => {
    expect(
      labelStyle({
        id: "a",
        text: "A",
        x: 1,
        y: 1,
        style: "ink",
        color: "violet",
      }),
    ).toBe("ink");
  });

  it("maps color layers and gray aliases", () => {
    expect(labelStyle({ id: "a", text: "A", x: 1, y: 1, color: "bleu" })).toBe(
      "bleu",
    );
    expect(labelStyle({ id: "a", text: "A", x: 1, y: 1, color: "gris" })).toBe(
      "gray",
    );
  });
});

describe("layoutColumns", () => {
  const cfg = schemaConfig(baseSchema);

  it("places left and right columns without overlap in y order", () => {
    const labels: Label[] = [
      {
        id: "l1",
        text: "Gauche haut",
        x: 100,
        y: 50,
        side: "left",
        color: "violet",
      },
      {
        id: "l2",
        text: "Gauche bas",
        x: 120,
        y: 400,
        side: "left",
        color: "violet",
      },
      { id: "r1", text: "Droite", x: 900, y: 200, side: "right", color: "bleu" },
    ];
    const placed = layoutColumns(labels, cfg, 16);
    expect(placed).toHaveLength(3);
    const left = placed.filter((p) => p.side === "left");
    expect(left[0].id).toBe("l1");
    expect(left[1].id).toBe("l2");
    expect(left[0].ly).toBeLessThan(left[1].ly);
    expect(left[0].rectX).toBeLessThan(0);
    expect(placed.find((p) => p.id === "r1")!.rectX).toBeGreaterThan(
      cfg.imageWidth,
    );
  });
});

describe("detectLayers", () => {
  it("returns color layers for skeleton-like labels", () => {
    const layers = detectLayers([
      { id: "a", text: "A", x: 1, y: 1, color: "violet" },
      { id: "b", text: "B", x: 2, y: 2, color: "bleu" },
    ]);
    expect(layers).toEqual(["violet", "bleu"]);
  });

  it("returns labels mode when no color layers", () => {
    const layers = detectLayers([
      { id: "a", text: "A", x: 1, y: 1, style: "ink" },
      { id: "b", text: "B", x: 2, y: 2, style: "gray" },
    ]);
    expect(layers).toEqual(["labels"]);
  });
});

describe("fitConfig", () => {
  it("widens margin when labels are long", () => {
    const labels: Label[] = [
      {
        id: "long",
        text: "Os naviculaire (ou petit sésamoïde) très long",
        x: 100,
        y: 100,
        side: "left",
        style: "ink",
      },
    ];
    const { cfg, fontSize } = fitConfig(baseSchema, labels, 15, 400);
    expect(fontSize).toBeGreaterThanOrEqual(13);
    expect(cfg.margin).toBeGreaterThanOrEqual(baseSchema.margin!);
  });
});

describe("styleAppearance", () => {
  it("uses red leaders for gray articulation style", () => {
    const look = styleAppearance(
      "gray",
      schemaConfig(baseSchema).colors,
      "#c62828",
    );
    expect(look.line).toBe("#c62828");
    expect(look.dot).toBe("#c62828");
  });
});
