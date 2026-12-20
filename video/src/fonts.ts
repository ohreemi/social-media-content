import { loadFont } from "@remotion/google-fonts/Inter";

// Loaded once; rendering waits until the font is ready.
export const { fontFamily } = loadFont("normal", {
  weights: ["500", "800"],
  subsets: ["latin"],
});
