const LOCAL_STORAGE_KEY = "musicStation:favorites";
const LOOP_MODES = ["off", "all", "one"];
const DEFAULT_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect fill='%23213563' width='400' height='400'/%3E%3Ctext x='50%25' y='50%25' fill='%23ffffff99' font-size='38' font-family='ui-sans-serif,system-ui,sans-serif' text-anchor='middle' dominant-baseline='middle'%3EMusic%3C/text%3E%3C/svg%3E";

const playlistEl = document.getElementById("playlist");
const audioPlayer = document.getElementById("audioPlayer");
const audioSource = document.getElementById("audioSource");
const trackTitleEl = document.getElementById("trackTitle");
const trackArtistEl = document.getElementById("trackArtist");
const coverArt = document.getElementById("coverArt");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const loopBtn = document.getElementById("loopBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const searchInput = document.getElementById("searchInput");
const playlistSelect = document.getElementById("playlistSelect");

let tracks = [];
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let loopMode = "off";
let favorites = new Set();
let activePlaylist = "all";
let searchTerm = "";

function getTrackId(track, index) {
  if (track && track.id) return track.id;
  return `track-${index}-${track.src}`;
}

function loadFavorites() {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    favorites = stored ? new Set(JSON.parse(stored)) : new Set();
  } catch (err) {
    console.warn("Failed to load favorites", err);
    favorites = new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(Array.from(favorites)));
  } catch (err) {
    console.warn("Failed to save favorites", err);
  }
}

function getFilteredTracks() {
  const all = tracks.map((track, index) => ({ track, index }));

  const byPlaylist = all.filter(({ track, index }) => {
    if (activePlaylist === "favorites") {
      const id = getTrackId(track, index);
      return favorites.has(id);
    }
    return true;
  });

  if (!searchTerm.trim()) return byPlaylist;

  const term = searchTerm.trim().toLowerCase();
  return byPlaylist.filter(({ track }) => {
    const title = (track.title || "").toLowerCase();
    const artist = (track.artist || "").toLowerCase();
    return title.includes(term) || artist.includes(term);
  });
}

function formatTrack(track, index) {
  const li = document.createElement("li");
  li.className = "track-item";
  li.dataset.index = index;
  li.dataset.id = getTrackId(track, index);

  const meta = document.createElement("div");
  meta.className = "track-meta";

  const title = document.createElement("div");
  title.className = "title";
  title.textContent = track.title;

  if (favorites.has(li.dataset.id)) {
    const star = document.createElement("span");
    star.className = "favorite";
    star.textContent = "★";
    title.prepend(star);
  }

  const artist = document.createElement("div");
  artist.className = "artist";
  artist.textContent = track.artist;

  meta.append(title, artist);

  const duration = document.createElement("span");
  duration.className = "duration";
  duration.textContent = "—";

  li.append(meta, duration);

  li.addEventListener("click", () => {
    loadTrack(Number(li.dataset.index));
    play();
  });

  return li;
}

function renderPlaylist() {
  playlistEl.innerHTML = "";
  const items = getFilteredTracks();
  items.forEach(({ track, index }) => {
    const item = formatTrack(track, index);
    playlistEl.append(item);
  });
  updateActiveTrack();
  updateDurations();
}

function updateActiveTrack() {
  if (!tracks.length) return;
  const currentId = getTrackId(tracks[currentIndex], currentIndex);
  const items = playlistEl.querySelectorAll("li");
  items.forEach((item) => {
    item.classList.toggle("active", item.dataset.id === currentId);
  });
}

function updateCover(track) {
  coverArt.src = track.cover || DEFAULT_COVER;
}

function loadTrack(index) {
  if (index < 0 || index >= tracks.length) return;
  currentIndex = index;
  const track = tracks[currentIndex];

  trackTitleEl.textContent = track.title;
  trackArtistEl.textContent = track.artist;
  audioSource.src = track.src;
  audioPlayer.load();
  updateCover(track);
  updateActiveTrack();
  updateFavoriteButton();
}

function play() {
  audioPlayer
    .play()
    .then(() => {
      isPlaying = true;
      playPauseBtn.textContent = "⏸";
    })
    .catch((err) => {
      console.warn("Play failed", err);
    });
}

function pause() {
  audioPlayer.pause();
  isPlaying = false;
  playPauseBtn.textContent = "▶️";
}

function togglePlay() {
  if (!audioSource.src) {
    loadTrack(0);
  }
  if (isPlaying) {
    pause();
  } else {
    play();
  }
}

function getFilteredIndexes() {
  return getFilteredTracks().map((item) => item.index);
}

function pickRandomIndex() {
  const pool = getFilteredIndexes();
  if (!pool.length) return currentIndex;
  if (pool.length === 1) return pool[0];
  let next = currentIndex;
  while (next === currentIndex) {
    next = pool[Math.floor(Math.random() * pool.length)];
  }
  return next;
}

function nextTrack() {
  if (!tracks.length) return;

  if (isShuffle) {
    currentIndex = pickRandomIndex();
  } else {
    const filtered = getFilteredIndexes();
    const currentPos = filtered.indexOf(currentIndex);
    if (currentPos === -1) {
      currentIndex = filtered[0] ?? currentIndex;
    } else if (currentPos === filtered.length - 1) {
      if (loopMode === "all") {
        currentIndex = filtered[0];
      }
    } else {
      currentIndex = filtered[currentPos + 1];
    }
  }

  loadTrack(currentIndex);
  if (isPlaying) play();
}

function prevTrack() {
  if (!tracks.length) return;

  if (isShuffle) {
    currentIndex = pickRandomIndex();
  } else {
    const filtered = getFilteredIndexes();
    const currentPos = filtered.indexOf(currentIndex);
    if (currentPos === -1) {
      currentIndex = filtered[0] ?? currentIndex;
    } else if (currentPos === 0) {
      if (loopMode === "all") {
        currentIndex = filtered[filtered.length - 1];
      }
    } else {
      currentIndex = filtered[currentPos - 1];
    }
  }

  loadTrack(currentIndex);
  if (isPlaying) play();
}

function updateDurations() {
  const items = playlistEl.querySelectorAll("li");
  items.forEach((item) => {
    const idx = Number(item.dataset.index);
    const track = tracks[idx];
    if (!track) return;
    const audio = new Audio(track.src);
    audio.addEventListener("loadedmetadata", () => {
      const minutes = Math.floor(audio.duration / 60);
      const seconds = Math.floor(audio.duration % 60)
        .toString()
        .padStart(2, "0");
      const durationEl = item.querySelector(".duration");
      if (durationEl) {
        durationEl.textContent = `${minutes}:${seconds}`;
      }
    });
  });
}

function setLoopMode(mode) {
  loopMode = mode;
  loopBtn.classList.toggle("active", mode !== "off");
  loopBtn.textContent = mode === "one" ? "🔂" : "🔁";
  loopBtn.setAttribute("aria-label", `Loop: ${mode}`);
}

function toggleLoopMode() {
  const next = LOOP_MODES[(LOOP_MODES.indexOf(loopMode) + 1) % LOOP_MODES.length];
  setLoopMode(next);
}

function setShuffle(enabled) {
  isShuffle = enabled;
  shuffleBtn.classList.toggle("active", enabled);
  shuffleBtn.setAttribute("aria-label", enabled ? "Shuffle on" : "Shuffle off");
}

function toggleShuffle() {
  setShuffle(!isShuffle);
}

function updateFavoriteButton() {
  if (!tracks.length) return;
  const id = getTrackId(tracks[currentIndex], currentIndex);
  const isFav = favorites.has(id);
  favoriteBtn.classList.toggle("active", isFav);
  favoriteBtn.setAttribute("aria-label", isFav ? "Remove from favorites" : "Add to favorites");
}

function toggleFavorite() {
  const id = getTrackId(tracks[currentIndex], currentIndex);
  if (favorites.has(id)) {
    favorites.delete(id);
  } else {
    favorites.add(id);
  }
  saveFavorites();
  renderPlaylist();
  updateFavoriteButton();
}

function loadTracks() {
  // Force the browser to always fetch the latest tracks.json (avoid stale cache)
  const url = `tracks.json?ts=${Date.now()}`;

  return fetch(url, { cache: "no-store" })
    .then((res) => {
      if (!res.ok) throw new Error("Failed to load tracks.json");
      return res.json();
    })
    .catch(() => {
      // fallback to a small built-in playlist if tracks.json is missing
      return [
        {
          id: "sample-1",
          title: "Sample Track 1",
          artist: "Artist Name",
          src: "audio/sample-1.mp3",
        },
        {
          id: "sample-2",
          title: "Sample Track 2",
          artist: "Artist Name",
          src: "audio/sample-2.mp3",
        },
      ];
    })
    .then((data) => {
      tracks = Array.isArray(data) ? data : [];
      renderPlaylist();
      if (tracks.length) {
        loadTrack(0);
      }
    });
}

function setupDragDrop() {
  const dropZone = document.body;

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("drag-over");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
  });

  dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("drag-over");

    const files = Array.from(event.dataTransfer.files).filter((file) =>
      file.type.startsWith("audio")
    );
    if (!files.length) return;

    const file = files[0];
    const url = URL.createObjectURL(file);
    const customTrack = {
      id: `local-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: "Local file",
      src: url,
    };

    tracks.unshift(customTrack);
    renderPlaylist();
    loadTrack(0);
    play();
  });
}

function onSearch() {
  searchTerm = searchInput.value;
  renderPlaylist();
}

function onPlaylistChange() {
  activePlaylist = playlistSelect.value;
  renderPlaylist();
}

audioPlayer.addEventListener("ended", () => {
  if (loopMode === "one") {
    audioPlayer.currentTime = 0;
    play();
  } else {
    nextTrack();
  }
});

playPauseBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextTrack);
prevBtn.addEventListener("click", prevTrack);
shuffleBtn.addEventListener("click", toggleShuffle);
loopBtn.addEventListener("click", toggleLoopMode);
favoriteBtn.addEventListener("click", toggleFavorite);
searchInput.addEventListener("input", onSearch);
playlistSelect.addEventListener("change", onPlaylistChange);

window.addEventListener("DOMContentLoaded", () => {
  loadFavorites();
  setShuffle(false);
  setLoopMode("off");
  loadTracks();
  setupDragDrop();
});
