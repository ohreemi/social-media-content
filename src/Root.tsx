import { Composition } from "remotion";
import { TikTokVideo, tikTokSchemaDefaults, SCENE } from "./TikTokVideo";
import { BudgetTips, BUDGET_DURATION } from "./BudgetTips";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="TikTokVideo"
    component={TikTokVideo}
    durationInFrames={SCENE * 5}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={tikTokSchemaDefaults}
    // Length = hook + one card per point + CTA
    calculateMetadata={({ props }) => ({ durationInFrames: SCENE * (props.points.length + 2) })}
  />
  <Composition
    id="BudgetTips"
    component={BudgetTips}
    durationInFrames={BUDGET_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
  </>
);
