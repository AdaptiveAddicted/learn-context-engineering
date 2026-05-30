# Audio Narration

Every lesson in this tutorial has narration. There are two modes:

## 1. Web Speech (default, zero setup)

The app ships with `src/data/audio/manifest.json` set to `provider: "webspeech"`.
At runtime it converts each lesson into a clean spoken script
(`src/lib/narration.js`) and reads it aloud with the browser's built-in
voices. No files to download, works offline in any modern browser.

- Section markers and an estimated progress clock are shown while listening.
- Seeking is disabled (Web Speech has no real timeline).

## 2. Pre-recorded MP3s (Edge TTS, higher quality)

To generate real MP3 audio (Microsoft neural voices, the same quality as the
Edge browser "Read Aloud" feature):

```bash
# one-time: install the free Edge TTS CLI (no API key needed)
pip install edge-tts        # or: python -m pip install edge-tts

# from the syllabus-output/ folder
npm run narration
```

This will:

1. Write a spoken script per lesson to `scripts/audio-scripts/<id>.txt`
2. Generate `public/audio/<id>.mp3` + `<id>.vtt` subtitles for all 44 lessons
3. Read real timing from the VTT files to build accurate section timestamps
4. Rewrite `src/data/audio/manifest.json` with `provider: "edge-tts"`

The app automatically prefers MP3s when the manifest provider is `edge-tts`,
and falls back to Web Speech for any lesson without an MP3.

### Options

| Env var | Default | Notes |
| --- | --- | --- |
| `NARRATION_VOICE` | `en-US-AriaNeural` | Any `edge-tts --list-voices` value |
| `NARRATION_RATE` | `+0%` | e.g. `+10%` to speed up the recording |

```bash
NARRATION_VOICE=en-US-GuyNeural npm run narration
```
