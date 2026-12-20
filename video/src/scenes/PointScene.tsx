import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../fonts";

type Props = {
  readonly number: string;
  readonly headline: string;
  readonly body: string;
  readonly accentColor: string;
};

// One tip / step / list item.
const PointSceneInner = ({ number, headline, body, accentColor }: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Interactive.Div
        name="Number"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 200,
          lineHeight: 1,
          color: accentColor,
          scale: interpolate(frame, [0, 0.5 * fps], [0, 1], {
            easing: Easing.spring({ damping: 10 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {number}
      </Interactive.Div>
      <Interactive.Div
        name="Point headline"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 88,
          lineHeight: 1.1,
          color: "white",
          textAlign: "center",
          maxWidth: 900,
          marginTop: 24,
          translate: interpolate(frame, [0.2 * fps, 0.7 * fps], ["0px 60px", "0px 0px"], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          opacity: interpolate(frame, [0.2 * fps, 0.5 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {headline}
      </Interactive.Div>
      <Interactive.Div
        name="Point body"
        style={{
          fontFamily,
          fontWeight: 500,
          fontSize: 48,
          lineHeight: 1.3,
          color: "rgba(255, 255, 255, 0.8)",
          textAlign: "center",
          maxWidth: 860,
          marginTop: 32,
          opacity: interpolate(frame, [0.6 * fps, 1 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {body}
      </Interactive.Div>
    </>
  );
};

export const PointScene = Interactive.create({
  Component: PointSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    number: { type: "string", default: "1", description: "Number" },
    headline: { type: "string", default: "", description: "Headline" },
    body: { type: "string", default: "", description: "Body" },
    accentColor: { type: "color", default: "#ffd60a", description: "Accent" },
  },
});
