"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Paper, IconButton, Typography, Box } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import MusicNoteIcon from "@mui/icons-material/MusicNote";

function getRandomMoodyBg() {
  const hues = [220, 240, 260, 270, 200];
  const h = hues[Math.floor(Math.random() * hues.length)];
  const s = 35 + Math.floor(Math.random() * 25);
  const l = 8 + Math.floor(Math.random() * 8);
  return `hsl(${h}, ${s}%, ${l}%)`;
}

function getMatchingTextColor() {
  return "hsl(210, 20%, 96%)";
}

async function fetchRandomTrack() {
  const letter = String.fromCharCode(97 + Math.floor(Math.random() * 26));
  const res = await fetch(
    `https://corsproxy.io/?https://api.deezer.com/search?q=${letter}&limit=50`
  );
  const data = await res.json();
  const tracks = data?.data || [];
  if (!tracks.length) return null;
  return tracks[Math.floor(Math.random() * tracks.length)];
}

async function fetchLyrics(artist, title, albumName, durationSeconds) {
  try {
    const params = new URLSearchParams({
      artist_name: artist,
      track_name: title,
      album_name: albumName || title,
      duration: String(Math.round(durationSeconds || 0)),
    });
    const res = await fetch(`https://lrclib.net/api/get?${params}`);
    if (!res.ok) return ["No lyrics available."];
    const data = await res.json();
    const raw = data.plainLyrics || data.syncedLyrics || "";
    const lines = raw
      .replace(/\[\d{2}:\d{2}(\.\d{2})?\]/g, "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!lines.length) return ["No lyrics available."];
    return lines;
  } catch {
    return ["No lyrics available."];
  }
}

export default function MoodyMusicClient() {
  const [mounted, setMounted] = useState(false);
  const [track, setTrack] = useState(null);
  const [lyricsArray, setLyricsArray] = useState([]);
  const [lineIndex, setLineIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [bgColor, setBgColor] = useState("hsl(220, 40%, 10%)");
  const [textColor, setTextColor] = useState("hsl(210, 20%, 96%)");

  useEffect(() => {
    setMounted(true);
    loadNewTrack();
  }, []);

  const loadNewTrack = useCallback(async () => {
    try {
      const song = await fetchRandomTrack();
      if (!song) return;
      setTrack(song);

      const lyrics = await fetchLyrics(
        song.artist.name,
        song.title,
        song.album?.title,
        song.duration
      );
      setLyricsArray(lyrics);
      setLineIndex(0);
      setExiting(false);

      setBgColor(getRandomMoodyBg());
      setTextColor(getMatchingTextColor());
    } catch (err) {
      console.error("Error fetching song or lyrics:", err);
      setTrack(null);
      setLyricsArray(["Could not load track."]);
    }
  }, []);

  useEffect(() => {
    if (!lyricsArray.length) return;
    if (exiting) {
      const t = setTimeout(() => {
        setLineIndex((prev) => (prev + 1) % lyricsArray.length);
        setExiting(false);
      }, 450);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setExiting(true), 3500);
    return () => clearTimeout(t);
  }, [lyricsArray.length, exiting, lineIndex]);

  if (!mounted) return null;

  const currentLine = lyricsArray[lineIndex] ?? "";

  return (
    <Box
      className="relative w-full min-h-screen flex items-center justify-center overflow-hidden transition-[background-color] duration-200 ease-out"
      sx={{ backgroundColor: bgColor }}
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")`,
        }}
      />

      <Paper
        elevation={0}
        className="relative z-10 flex flex-col items-center gap-5 md:gap-6 w-[92%] max-w-3xl py-6 px-6 md:py-8 md:px-10 rounded-2xl border border-white/6 bg-zinc-900/80 backdrop-blur-xl transition-colors duration-200"
      >
        {track ? (
          <>
            <Box className="flex items-center gap-6 md:gap-8 w-full">
              <Box className="shrink-0 w-32 h-32 md:w-40 md:h-40 overflow-hidden rounded-xl shadow-lg transition-transform duration-300 hover:scale-[1.02]">
                <img
                  src={track.album?.cover_big || track.album?.cover_medium}
                  alt={track.title}
                  className="w-full h-full object-cover"
                />
              </Box>
              <Box className="flex-1 min-w-0 text-left">
                <Typography
                  variant="h5"
                  component="h1"
                  className="font-semibold text-zinc-100 truncate"
                  sx={{ color: textColor }}
                >
                  {track.title}
                </Typography>
                <Typography
                  variant="body1"
                  className="flex items-center gap-1.5 mt-0.5 text-zinc-400"
                >
                  <MusicNoteIcon className="text-base!" />
                  <span className="truncate">{track.artist?.name}</span>
                </Typography>
              </Box>
            </Box>

            <Box className="w-full h-px bg-white/6" />

            <Box className="min-h-14 md:min-h-16 flex items-center justify-center px-2 w-full">
              <Typography
                variant="body1"
                className={`text-center text-base md:text-lg max-w-full transition-all duration-400 ease-out origin-center ${exiting ? "opacity-0 scale-95" : "opacity-100 scale-100"}`}
                sx={{ color: textColor }}
              >
                {currentLine}
              </Typography>
            </Box>

            <IconButton
              onClick={loadNewTrack}
              size="medium"
              className="text-zinc-400! hover:text-zinc-100! hover:bg-white/5! transition-all duration-200"
              aria-label="New song"
            >
              <RefreshIcon fontSize="medium" />
            </IconButton>
          </>
        ) : (
          <Typography variant="body1" className="text-zinc-400 py-8">
            Loading...
          </Typography>
        )}
      </Paper>
    </Box>
  );
}
