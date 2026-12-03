# social-media-content
Guide and resources for creating social media content, particularly TikTok videos with AI-powered tools

## Video generation with Remotion

Videos are built in code with [Remotion](https://www.remotion.dev) (React → MP4), sized 1080×1920 for TikTok/Reels/Shorts.

```bash
npm install
npm run studio        # live preview & editor in the browser
npm run render        # render with default text → out/tiktok.mp4
npm run render:props  # render with the text/colors in props.json
```

Edit `props.json` to change the hook, the list of points, the call to action and the colors. The video length adjusts to the number of points (2 seconds per card). The template lives in `src/TikTokVideo.tsx`.

Note: Remotion is free for individuals and companies of up to 3 people; larger companies need a [company license](https://www.remotion.dev/license).

### Budgeting tips video

`src/BudgetTips.tsx` is a fully animated, illustrated version: piggy bank, 50/30/20 donut chart, 24-hour clock, canceled subscriptions, spending tracker, and a "Follow" call to action. Render it with `npm run render:budget`.

The voiceover (vidIQ, voice "Jessica") lives in `public/voice/line0–6.mp3`, one file per scene. Scene lengths in `src/voice.ts` stretch automatically to fit each line.
