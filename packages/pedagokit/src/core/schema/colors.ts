/**
 * Palette de calques schémas (défaut anatomie Hypologie).
 * Les apps peuvent surcharger via `schema.colors`.
 */
export const LABEL_COLORS: Record<string, string> = {
  violet: "#7b4fc4",
  bleu: "#2a6fdb",
  jaune: "#b8860b",
  rose: "#c2185b",
  ink: "#18181b",
  cyan: "#00bcd4",
  gray: "#3a3a3a",
  gris: "#3a3a3a",
};

export const COLOR_LAYERS = ["violet", "bleu", "jaune", "rose"] as const;
export type ColorLayer = (typeof COLOR_LAYERS)[number];

export const LAYER_LEGEND: Record<string, string> = {
  violet: "Rachis / cage",
  bleu: "Membres / bassin",
  jaune: "Boulet / sésamoïdes",
  rose: "Phalanges / naviculaire",
};
