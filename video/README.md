# Social media video templates (Remotion)

Videos written in React with [Remotion](https://www.remotion.dev). One template is set up in three sizes:

| Composition      | Size      | Use it for                               |
| ---------------- | --------- | ---------------------------------------- |
| `Tips-Vertical`  | 1080×1920 | TikTok, Instagram Reels, YouTube Shorts, Stories |
| `Tips-Square`    | 1080×1080 | Instagram / LinkedIn / X feed posts      |
| `Tips-Landscape` | 1920×1080 | YouTube, X, LinkedIn landscape           |

All three play the same 12.9s "3 tips" video (30 fps): **Hook → Tip 1 → Tip 2 → Tip 3 → CTA**, with slide transitions and a progress bar along the bottom.

## Commands

```bash
npm install          # first time only
npm run dev          # open Remotion Studio to preview and edit
npm run render:all   # write MP4s for all three sizes to out/
npm run render:vertical   # or render just one size (also :square, :landscape)
npm run lint         # ESLint + TypeScript checks
```

## Files

```
src/
  Root.tsx              registers the compositions (sizes, fps, duration)
  fonts.ts              loads Inter from Google Fonts
  videos/TipsVideo.tsx  the template: scene order, copy, colors, transitions
  scenes/
    HookScene.tsx       opening line with a small "kicker" line above it
    PointScene.tsx      big number + headline + body text
    CtaScene.tsx        call to action + a pill with your handle
```

## Making a new video

- **Change the words and colors:** edit the props in `src/videos/TipsVideo.tsx`, or select a layer in Studio and edit it there. Studio saves your changes back to the code.
- **Add or remove a tip:** copy or delete a `<TransitionSeries.Sequence>` (and the `<TransitionSeries.Transition>` next to it). Then update `durationInFrames` in `Root.tsx`:
  total = sum of scene lengths − (number of transitions × 12).
- **Make a new template:** copy `TipsVideo.tsx`, reuse the scenes, and register it in `Root.tsx`.

## Rendering in a restricted network

Remotion downloads Chrome Headless Shell from `remotion.media` the first time you render. If that host is blocked, use a Chrome or Chromium that is already installed:

```bash
npx remotion render Tips-Vertical out/tips-vertical.mp4 \
  --browser-executable=/path/to/chrome --chrome-mode=chrome-for-testing
```

## License

Remotion is free for individuals and teams of up to 3 people. Larger companies need a [company license](https://www.remotion.dev/docs/license).
