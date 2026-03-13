# Audio assets

Put your audio files (MP3, WAV, etc.) in this directory.

Example:
- `sample-1.mp3`
- `sample-2.mp3`

You can generate `tracks.json` automatically with:

```sh
node generate-tracks.js
```

If you want album art, create an `audio/covers/` directory and add images using the same base name as the audio file (e.g. `song.jpg`).
