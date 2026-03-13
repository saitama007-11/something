#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const AUDIO_DIR = path.join(__dirname, "audio");
const OUT_FILE = path.join(__dirname, "tracks.json");
const AUDIO_EXTENSIONS = [".mp3", ".m4a", ".wav", ".ogg", ".flac"];
const COVER_DIR = path.join(AUDIO_DIR, "covers");

function slug(value) {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "")
    .replace(/\-+/g, "-")
    .replace(/(^\-|\-$)/g, "");
}

function buildTrack(file) {
  const name = path.basename(file, path.extname(file));
  const id = slug(name) || `track-${Date.now()}`;
  // Encode the filename so it works reliably in browsers (spaces/special chars)
  const filePath = `audio/${encodeURIComponent(file)}`;

  const track = {
    id,
    title: name,
    artist: "",
    src: filePath,
  };

  if (fs.existsSync(COVER_DIR)) {
    const coverCandidates = [
      `${name}.jpg`,
      `${name}.png`,
      `${name}.webp`,
      `${name}.jpeg`,
    ];
    const coverFile = coverCandidates.find((c) =>
      fs.existsSync(path.join(COVER_DIR, c))
    );
    if (coverFile) {
      track.cover = `audio/covers/${encodeURIComponent(coverFile)}`;
    }
  }

  return track;
}

function main() {
  if (!fs.existsSync(AUDIO_DIR)) {
    console.error("Audio directory not found:", AUDIO_DIR);
    process.exit(1);
  }

  const files = fs.readdirSync(AUDIO_DIR).filter((f) => {
    const ext = path.extname(f).toLowerCase();
    return AUDIO_EXTENSIONS.includes(ext);
  });

  if (!files.length) {
    console.warn("No audio files found in", AUDIO_DIR);
    fs.writeFileSync(OUT_FILE, JSON.stringify([], null, 2) + "\n");
    console.log(`Generated ${OUT_FILE} (empty playlist).`);
    return;
  }

  const tracks = files
    .sort()
    .map((file) => buildTrack(file));

  fs.writeFileSync(OUT_FILE, JSON.stringify(tracks, null, 2) + "\n");
  console.log(`Generated ${OUT_FILE} with ${tracks.length} tracks.`);
}

main();
