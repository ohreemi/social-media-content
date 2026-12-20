import { Composition, Folder } from "remotion";
import { CtaScene } from "./scenes/CtaScene";
import { HookScene } from "./scenes/HookScene";
import { PointScene } from "./scenes/PointScene";
import { TipsVideo } from "./videos/TipsVideo";

// Common social formats:
//   9:16 1080x1920 -> TikTok, Instagram Reels, YouTube Shorts, Stories
//   1:1  1080x1080 -> Instagram / LinkedIn / X feed
//   16:9 1920x1080 -> YouTube, X, LinkedIn landscape
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Vertical-9x16">
        <Composition
          id="Tips-Vertical"
          component={TipsVideo}
          durationInFrames={387}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Square-1x1">
        <Composition
          id="Tips-Square"
          component={TipsVideo}
          durationInFrames={387}
          fps={30}
          width={1080}
          height={1080}
        />
      </Folder>
      <Folder name="Landscape-16x9">
        <Composition
          id="Tips-Landscape"
          component={TipsVideo}
          durationInFrames={387}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
      <Folder name="Scenes">
        <Composition
          id="HookScene"
          component={HookScene}
          durationInFrames={75}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            kicker: "Stop scrolling",
            headline: "3 tips to make videos people finish",
            accentColor: "#ffd60a",
            style: {
              backgroundColor: "#111111",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            },
          }}
        />
        <Composition
          id="PointScene"
          component={PointScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            number: "1",
            headline: "Hook in the first second",
            body: "Open with the payoff or a bold claim, not an intro.",
            accentColor: "#ffd60a",
            style: {
              backgroundColor: "#1d3557",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            },
          }}
        />
        <Composition
          id="CtaScene"
          component={CtaScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            headline: "Follow for more creator tips",
            handle: "@yourhandle",
            accentColor: "#ffd60a",
            style: {
              backgroundColor: "#111111",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 100,
            },
          }}
        />
      </Folder>
    </>
  );
};
