import { COLOR_LAYERS, LABEL_COLORS } from "./colors";
import type {
  Label,
  LabelSide,
  PlacedLabel,
  Schema,
  SchemaConfig,
  StyleAppearance,
} from "./types";

const LABEL_GAP = 18;

export function schemaConfig(schema: Partial<Schema> = {}): SchemaConfig {
  const imageWidth = Number(schema.imageWidth) || 1024;
  const imageHeight = Number(schema.imageHeight) || 572;
  const margin = Number(schema.margin) || 300;
  return {
    imageWidth,
    imageHeight,
    margin,
    padX: 20,
    padY: 20,
    lineColor: schema.lineColor || null,
    colors: { ...LABEL_COLORS, ...(schema.colors || {}) },
    leftX: -margin + 4,
    rightX: imageWidth + 16,
    marginTop: 8,
    marginBottom: imageHeight - 8,
    viewBox: `${-margin - 20} ${-20} ${imageWidth + 2 * margin + 40} ${imageHeight + 40}`,
    viewW: imageWidth + 2 * margin + 40,
    viewH: imageHeight + 40,
  };
}

export function labelStyle(label: Label): string {
  if (label.style) return String(label.style);
  if (label.color && (COLOR_LAYERS as readonly string[]).includes(label.color)) {
    return label.color;
  }
  if (label.color === "cyan") return "cyan";
  if (label.color === "gray" || label.color === "gris") return "gray";
  return label.color || "ink";
}

export function normalizeLabel(
  label: Label,
  cfg: SchemaConfig,
): Label & {
  style: string;
  side: LabelSide;
  color: string;
} {
  let x = Number(label.x);
  let y = Number(label.y);
  if (x <= 100 && y <= 100) {
    x = x * (cfg.imageWidth / 100);
    y = y * (cfg.imageHeight / 100);
  }
  const style = labelStyle(label);
  let side = label.side;
  if (side !== "left" && side !== "right") {
    side = x < cfg.imageWidth / 2 ? "left" : "right";
  }
  return { ...label, x, y, style, side, color: label.color || style };
}

export function estimateWidth(text: string, fontSize: number): number {
  return Math.max(48, text.length * fontSize * 0.58);
}

export function layoutColumns(
  labels: Label[],
  cfg: SchemaConfig,
  fontSize: number,
): PlacedLabel[] {
  const left: Array<ReturnType<typeof normalizeLabel>> = [];
  const right: Array<ReturnType<typeof normalizeLabel>> = [];
  labels.forEach((label) => {
    const n = normalizeLabel(label, cfg);
    (n.side === "left" ? left : right).push(n);
  });
  left.sort((a, b) => a.y - b.y);
  right.sort((a, b) => a.y - b.y);

  const place = (
    list: Array<ReturnType<typeof normalizeLabel>>,
    side: LabelSide,
  ): PlacedLabel[] => {
    if (!list.length) return [];
    const boxH = fontSize * 1.45;
    const count = list.length;
    const span = Math.max(boxH, cfg.imageHeight - boxH);
    const step = count === 1 ? 0 : Math.max(boxH + 4, span / (count - 1));
    const total = boxH + step * (count - 1);
    const first = Math.max(
      boxH * 0.55,
      (cfg.imageHeight - total) / 2 + boxH * 0.55,
    );
    return list.map((label, i) => {
      const textW = estimateWidth(label.text, fontSize);
      const boxW = textW + 12;
      const ly = first + i * step;
      if (side === "left") {
        const rectX = -LABEL_GAP - boxW;
        return { ...label, rectX, boxW, ly, textX: rectX + 6, alignLeft: true };
      }
      const rectX = cfg.imageWidth + LABEL_GAP;
      return {
        ...label,
        rectX,
        boxW,
        ly,
        textX: rectX + boxW - 6,
        alignLeft: false,
      };
    });
  };

  return [...place(left, "left"), ...place(right, "right")];
}

function longestBox(labels: Label[], fontSize: number): number {
  let max = 80;
  labels.forEach((label) => {
    max = Math.max(max, estimateWidth(label.text, fontSize) + 12);
  });
  return max;
}

/** Pure fit: pass viewport width instead of reading the DOM. */
export function fitConfig(
  schema: Schema,
  labels: Label[],
  minFontPx: number,
  boxWidth = 900,
): { cfg: SchemaConfig; fontSize: number } {
  const base = schemaConfig(schema);
  const marginCap = Math.round(base.imageWidth * 0.7);
  let fontSize = 20;
  while (
    longestBox(labels, fontSize) + LABEL_GAP + 8 > marginCap &&
    fontSize > 13
  ) {
    fontSize -= 1;
  }
  const screenFont =
    fontSize * (boxWidth / (base.imageWidth + 2 * marginCap + 40));
  if (screenFont < minFontPx && fontSize < 20) {
    fontSize = Math.min(20, fontSize + 2);
  }
  const need = Math.min(
    marginCap,
    Math.ceil(longestBox(labels, fontSize) + LABEL_GAP + 8),
  );
  const cfg = schemaConfig({ ...schema, margin: Math.max(base.margin, need) });
  return { cfg, fontSize };
}

export function detectLayers(labels: Label[]): string[] {
  const styles = new Set(labels.map((l) => labelStyle(l)));
  const colorOnes = COLOR_LAYERS.filter((c) => styles.has(c));
  if (colorOnes.length) return [...colorOnes];
  return ["labels"];
}

export function styleAppearance(
  style: string,
  colors: Record<string, string>,
  lineColor?: string | null,
): StyleAppearance {
  if (style === "cyan") {
    return {
      stroke: colors.ink,
      text: colors.ink,
      fill: "#7fdbff",
      line: lineColor || colors.ink,
      dot: colors.cyan,
    };
  }
  if (style === "ink") {
    return {
      stroke: colors.ink,
      text: colors.ink,
      fill: "#ffffff",
      line: lineColor || colors.ink,
      dot: colors.ink,
    };
  }
  if (style === "gray" || style === "gris") {
    return {
      stroke: colors.gray,
      text: colors.gray,
      fill: "#ffffff",
      line: lineColor || "#c62828",
      dot: lineColor || "#c62828",
    };
  }
  const c = colors[style] || colors.ink;
  return {
    stroke: c,
    text: c,
    fill: "#ffffff",
    line: lineColor || c,
    dot: c,
  };
}

export function filterLabelsByLayers(
  labels: Label[],
  layers: Set<string>,
): Label[] {
  const available = detectLayers(labels);
  const simpleMode = available[0] === "labels";
  if (simpleMode) return layers.has("labels") ? labels : [];
  return labels.filter(
    (l) => layers.has(labelStyle(l)) || (l.color && layers.has(l.color)),
  );
}
