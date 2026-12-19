import { Color } from "three";

// Colores de la escena (§10.5). Son visualización de datos, no parte de la paleta de la UI.
export const HEAT_NONE = "#64748b";
const HEAT_LOW = new Color("#facc15");
const HEAT_MID = new Color("#f97316");
const HEAT_HIGH = new Color("#dc2626");

// heat 0 → gris; (0, 1] → amarillo → naranja → rojo.
export function heatColor(heat: number, target: Color) {
  if (heat <= 0) return target.set(HEAT_NONE);
  return heat < 0.5 ? target.lerpColors(HEAT_LOW, HEAT_MID, heat * 2) : target.lerpColors(HEAT_MID, HEAT_HIGH, (heat - 0.5) * 2);
}

const LANGUAGE_COLORS: Record<string, string> = {
  ts: "#3178c6",
  tsx: "#5aa0e6",
  js: "#f1e05a",
  jsx: "#e3c84a",
  mjs: "#f1e05a",
  cjs: "#f1e05a",
  json: "#a3a380",
  css: "#a26bd6",
  scss: "#c6538c",
  html: "#e34c26",
  vue: "#41b883",
  svelte: "#ff3e00",
  md: "#6fb8a6",
  mdx: "#58a69a",
  py: "#4b8bbe",
  go: "#00add8",
  rs: "#dea584",
  rb: "#cc342d",
  java: "#b07219",
  kt: "#a97bff",
  swift: "#f05138",
  c: "#8e9aaf",
  h: "#8e9aaf",
  cpp: "#f34b7d",
  cs: "#68217a",
  php: "#777bb4",
  sh: "#89e051",
  yml: "#cb7676",
  yaml: "#cb7676",
  toml: "#9c4221",
};

// Extensiones sin color propio van en gris.
export function languageColor(ext: string) {
  return LANGUAGE_COLORS[ext] ?? HEAT_NONE;
}
