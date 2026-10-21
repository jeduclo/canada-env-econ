// Chart colours. Categorical slots are used in this fixed order (validated for
// colour-vision deficiency on adjacent pairs). Never cycle past 8.
export const CATEGORICAL = {
  light: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"],
  dark: ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#008300", "#9085e9", "#e66767"],
} as const;

// Single-hue sequential ramp (blue), light -> dark.
export const SEQUENTIAL = ["#cde2fb", "#9ec5f4", "#6da7ec", "#3987e5", "#256abf", "#184f95", "#0d366b"];

// Diverging poles: cool (below) / warm (above), neutral midpoint grey.
export const DIVERGING = {
  light: { cool: "#2a78d6", warm: "#e34948", mid: "#f0efec" },
  dark: { cool: "#3987e5", warm: "#e66767", mid: "#383835" },
} as const;

export const CHROME = {
  light: { surface: "#fcfcfb", grid: "#e6ebe9", axis: "#8a9692", text: "#14302a", muted: "#5b6a65", deemph: "#c7cfcc", ring: "#fcfcfb" },
  dark: { surface: "#1a1d1c", grid: "#2c3431", axis: "#7c8984", text: "#e8efec", muted: "#a9b6b1", deemph: "#3d4743", ring: "#1a1d1c" },
} as const;

export type Scheme = "light" | "dark";
