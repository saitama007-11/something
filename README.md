# Music Station

A simple static music player template with shuffle, loop, search, and playlists.

## Getting Started

1. Put your audio files in the `audio/` folder (e.g., `audio/my-song.mp3`).
2. (Optional) For album art, place images in `audio/covers/` using the same base name as the audio file (e.g., `audio/covers/my-song.jpg`).
3. Run:

   ```sh
   node generate-tracks.js
   ```

   This creates `tracks.json` based on the audio files in `audio/`.
4. Open `index.html` in a browser.

## Features

- Shuffle + loop (off / all / one)
- Search tracks by title or artist
- Favorites playlist + track bookmarking
- Live playlist filtering
- Optional album art support (via `tracks.json` or `audio/covers/`)
- Drag & drop an audio file to play instantly

## Customization

- Edit `tracks.json` to adjust titles, artists, and cover art.
- If you add or remove files from `audio/`, rerun `node generate-tracks.js`.
- All preferences (favorites) are saved in your browser's local storage.

## Notes

- This is a static site; no server required.
- For best results, use a modern Chromium or Firefox browser.
