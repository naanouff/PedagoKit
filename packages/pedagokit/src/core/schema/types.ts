import type { ColorLayer } from "./colors";

export type LabelSide = "left" | "right";

export type LabelStyle =
  | ColorLayer
  | "ink"
  | "cyan"
  | "gray"
  | "gris"
  | string;

export interface Label {
  id: string;
  text: string;
  x: number;
  y: number;
  xReal?: number;
  yReal?: number;
  color?: string;
  style?: LabelStyle;
  side?: LabelSide;
  region?: string;
  hint?: string;
}

export interface Schema {
  image: string;
  imageRealistic?: string;
  imageWidth: number;
  imageHeight: number;
  margin?: number;
  lineColor?: string;
  note?: string;
  colors?: Record<string, string>;
  labels: Label[];
}

export interface SchemaConfig {
  imageWidth: number;
  imageHeight: number;
  margin: number;
  padX: number;
  padY: number;
  lineColor: string | null;
  colors: Record<string, string>;
  leftX: number;
  rightX: number;
  marginTop: number;
  marginBottom: number;
  viewBox: string;
  viewW: number;
  viewH: number;
}

export interface PlacedLabel extends Label {
  style: string;
  side: LabelSide;
  color: string;
  rectX: number;
  boxW: number;
  ly: number;
  textX: number;
  alignLeft: boolean;
}

export interface StyleAppearance {
  stroke: string;
  text: string;
  fill: string;
  line: string;
  dot: string;
}
