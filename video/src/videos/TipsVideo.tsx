import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CtaScene } from "../scenes/CtaScene";
import { HookScene } from "../scenes/HookScene";
import { PointScene } from "../scenes/PointScene";

/**
 * "3 tips" template: Hook -> 3 points -> CTA.
 * The same component is registered as vertical, square and landscape
 * compositions in Root.tsx; layouts are centered so they adapt.
 *
 * Total length = sum of scene durations - sum of transition durations.
 * 75 + 90 + 90 + 90 + 90 - 4 * 12 = 387 frames (12.9s at 30fps).
 */
export const TipsVideo = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#111111" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Hook" durationInFrames={75}>
          <HookScene
            name="Hook"
            kicker="Stop scrolling"
            headline="3 tips to make videos people finish"
            accentColor="#ffd60a"
            style={{
              backgroundColor: "#111111",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            }}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="Tip 1" durationInFrames={90}>
          <PointScene
            name="Tip 1"
            number="1"
            headline="Hook in the first second"
            body="Open with the payoff or a bold claim, not an intro."
            accentColor="#ffd60a"
            style={{
              backgroundColor: "#1d3557",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            }}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="Tip 2" durationInFrames={90}>
          <PointScene
            name="Tip 2"
            number="2"
            headline="Put text on screen"
            body="Most people watch on mute. Big captions keep them in."
            accentColor="#ffd60a"
            style={{
              backgroundColor: "#6a040f",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            }}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="Tip 3" durationInFrames={90}>
          <PointScene
            name="Tip 3"
            number="3"
            headline="Cut every pause"
            body="A new visual every 2-3 seconds holds attention."
            accentColor="#ffd60a"
            style={{
              backgroundColor: "#2d6a4f",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            }}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="CTA" durationInFrames={90}>
          <CtaScene
            name="CTA"
            headline="Follow for more creator tips"
            handle="@yourhandle"
            accentColor="#ffd60a"
            style={{
              backgroundColor: "#111111",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            }}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      {/* Progress bar: computed per frame, so not editable in Studio. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 12,
          width: `${interpolate(frame, [0, durationInFrames - 1], [0, 100])}%`,
          backgroundColor: "#ffd60a",
        }}
      />
    </AbsoluteFill>
  );
};
