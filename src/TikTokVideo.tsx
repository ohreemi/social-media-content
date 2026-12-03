import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type TikTokProps = {
  hook: string;
  points: string[];
  cta: string;
  background: string;
  accent: string;
};

export const tikTokSchemaDefaults: TikTokProps = {
  hook: "3 AI tools that save me 10 hours a week",
  points: ["Write scripts in seconds", "Auto-caption every video", "Batch-render in code"],
  cta: "Follow for more",
  background: "#0f0f1a",
  accent: "#ff2d6f",
};

export const SCENE = 60; // frames per text card (2s at 30fps)

const Card: React.FC<{ text: string; accent: string; big?: boolean }> = ({ text, accent, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const exit = interpolate(frame, [SCENE - 10, SCENE], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 90 }}>
      <div
        style={{
          fontFamily: "Inter, Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: big ? 96 : 84,
          lineHeight: 1.15,
          color: "white",
          textAlign: "center",
          opacity: exit,
          transform: `translateY(${(1 - enter) * 120}px) scale(${0.85 + enter * 0.15})`,
          textShadow: `0 0 40px ${accent}88`,
        }}
      >
        {text}
        <div style={{ height: 14, width: 220 * enter, background: accent, margin: "40px auto 0", borderRadius: 7 }} />
      </div>
    </AbsoluteFill>
  );
};

export const TikTokVideo: React.FC<TikTokProps> = ({ hook, points, cta, background, accent }) => {
  const scenes = [hook, ...points.map((p, i) => `${i + 1}. ${p}`), cta];
  return (
    <AbsoluteFill style={{ background }}>
      {scenes.map((text, i) => (
        <Sequence key={i} from={i * SCENE} durationInFrames={SCENE}>
          <Card text={text} accent={accent} big={i === 0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
