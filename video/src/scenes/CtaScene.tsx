import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../fonts";

type Props = {
  readonly headline: string;
  readonly handle: string;
  readonly accentColor: string;
};

// Closing scene: tell the viewer what to do next.
const CtaSceneInner = ({ headline, handle, accentColor }: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Interactive.Div
        name="CTA headline"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 96,
          lineHeight: 1.1,
          color: "white",
          textAlign: "center",
          maxWidth: 900,
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {headline}
      </Interactive.Div>
      <Interactive.Div
        name="Handle pill"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 56,
          color: "#111111",
          backgroundColor: accentColor,
          borderRadius: 999,
          padding: "20px 56px",
          marginTop: 56,
          scale: interpolate(frame, [0.3 * fps, 0.9 * fps], [0, 1], {
            easing: Easing.spring({ damping: 10 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {handle}
      </Interactive.Div>
    </>
  );
};

export const CtaScene = Interactive.create({
  Component: CtaSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    headline: { type: "string", default: "", description: "Headline" },
    handle: { type: "string", default: "@yourhandle", description: "Handle" },
    accentColor: { type: "color", default: "#ffd60a", description: "Accent" },
  },
});
