import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../fonts";

type Props = {
  readonly kicker: string;
  readonly headline: string;
  readonly accentColor: string;
};

// Opening scene: grab attention in the first second.
const HookSceneInner = ({ kicker, headline, accentColor }: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Interactive.Div
        name="Kicker"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 44,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: accentColor,
          marginBottom: 32,
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {kicker}
      </Interactive.Div>
      <Interactive.Div
        name="Headline"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 110,
          lineHeight: 1.05,
          color: "white",
          textAlign: "center",
          maxWidth: 900,
          scale: interpolate(frame, [0, 0.6 * fps], [0.8, 1], {
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          opacity: interpolate(frame, [0, 0.3 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {headline}
      </Interactive.Div>
    </>
  );
};

export const HookScene = Interactive.create({
  Component: HookSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    kicker: { type: "string", default: "", description: "Kicker" },
    headline: { type: "string", default: "", description: "Headline" },
    accentColor: { type: "color", default: "#ffd60a", description: "Accent" },
  },
});
