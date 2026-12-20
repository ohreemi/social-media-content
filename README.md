# social-media-content
Guide and resources for creating social media content, particularly TikTok videos with AI-powered tools

## Remotion setup

This repo is a Remotion project (TikTok captions template, 1080×1920) with Remotion's official agent skills installed in `.agents/skills` (linked from `.claude/skills`, so Claude Code picks them up). Start with `/remotion-best-practices`.

In Claude Code cloud sessions, Remotion can't download its own browser, so pass the preinstalled one when rendering:

```console
npx remotion render --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
```

Welcome to your Remotion project!

### Commands

**Install Dependencies**

```console
npm i --loglevel=error
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

### Captioning

Replace the `sample-video.mp4` with your video file.
Caption all the videos in you `public` by running the following command:

```console
node sub.mjs
```

Only caption a specific video:

```console
node sub.mjs <path-to-video-file>
```

Only caption a specific folder:

```console
node sub.mjs <path-to-folder>
```

### Configure Whisper.cpp

Captioning will download Whisper.cpp and the 1.5GB big `medium.en` model. To configure which model is being used, you can configure the variables in `whisper-config.mjs`.

### Non-English languages

To support non-English languages, you need to change the `WHISPER_MODEL` variable in `whisper-config.mjs` to a model that does not have a `.en` suffix.

### Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

### Help

We provide help on our [Discord server](https://remotion.dev/discord).

### Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

### License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
