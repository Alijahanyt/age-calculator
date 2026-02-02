"use client";

import React, { useEffect, useState } from "react";
import { Paper, IconButton, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

// Helper: generate a random dark background color
function getRandomDarkColor() {
  const r = Math.floor(Math.random() * 80); // 0-79
  const g = Math.floor(Math.random() * 80);
  const b = Math.floor(Math.random() * 80);
  return `rgb(${r},${g},${b})`;
}

// Helper: generate a bright color for text
function getRandomBrightColor() {
  const r = 150 + Math.floor(Math.random() * 105); // 150-255
  const g = 150 + Math.floor(Math.random() * 105);
  const b = 150 + Math.floor(Math.random() * 105);
  return `rgb(${r},${g},${b})`;
}

// Fetch a random track from Deezer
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

// Fetch lyrics from lyrics.ovh
async function fetchLyrics(artist, title) {
  try {
    const res = await fetch(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(
        artist
      )}/${encodeURIComponent(title)}`
    );
    const data = await res.json();
    const lines = (data.lyrics || "").split("\n").filter(Boolean);
    if (!lines.length) return ["No lyrics available."];
    return lines;
  } catch {
    return ["No lyrics available."];
  }
}

// Typewriter effect hook
function useTypewriter(textArray, speed = 40) {
  const [displayed, setDisplayed] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!textArray || !textArray.length) return;
    let i = 0;
    setDisplayed("");
    const interval = setInterval(() => {
      const line = textArray[index];
      setDisplayed((prev) => prev + line[i]);
      i++;
      if (i >= line.length) {
        clearInterval(interval);
        setTimeout(() => {
          setIndex((prev) => (prev + 1) % textArray.length);
        }, 1500);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [index, textArray, speed]);

  return displayed;
}

export default function MusicVibeCard() {
  const [mounted, setMounted] = useState(false);
  const [track, setTrack] = useState(null);
  const [lyricsArray, setLyricsArray] = useState([]);
  const [bgColor, setBgColor] = useState("rgb(15,15,30)");
  const [textColor, setTextColor] = useState("rgb(255,255,255)");

  useEffect(() => {
    setMounted(true);
    loadNewTrack();
  }, []);

  const loadNewTrack = async () => {
    try {
      const song = await fetchRandomTrack();
      if (!song) return;
      setTrack(song);

      const lyrics = await fetchLyrics(song.artist.name, song.title);
      setLyricsArray(lyrics);

      // Random colors per song
      setBgColor(getRandomDarkColor());
      setTextColor(getRandomBrightColor());
    } catch (err) {
      console.error("Error fetching song or lyrics:", err);
      setTrack(null);
      setLyricsArray(["Could not load track."]);
    }
  };

  const typedLyrics = useTypewriter(lyricsArray, 40);

  if (!mounted) return null; // prevent SSR mismatch

  return (
    <div
      className="relative w-full h-screen flex items-center justify-center overflow-hidden"
      style={{
        background: bgColor,
        transition: "background 0.8s ease",
      }}
    >
      {/* Film Grain */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")`,
        }}
      />

      <Paper
        elevation={24}
        className="relative z-10 flex flex-col items-center gap-10"
        style={{
          minHeight: "65vh",
          width: "55%",
          padding: "3rem 2rem",
          background: "rgba(10,10,30,0.7)",
          backdropFilter: "blur(28px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "2rem",
          transition: "background 0.8s ease",
        }}
      >
        {track ? (
          <>
            {/* Album Art */}
            <div className="w-80 h-80 overflow-hidden rounded-3xl shadow-2xl transition-transform duration-700 hover:scale-105 hover:rotate-1">
              <img
                src={track.album.cover_big || track.album.cover_medium}
                alt={track.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Track Info */}
            <Typography
              variant="h2"
              className="font-bold text-center tracking-wide"
              style={{ color: textColor, transition: "color 0.8s ease" }}
            >
              {track.title}
            </Typography>
            <Typography
              variant="h4"
              className="text-center tracking-wide"
              style={{ color: textColor, transition: "color 0.8s ease" }}
            >
              {track.artist.name}
            </Typography>

            {/* Lyrics */}
            <Typography
              className="text-center text-2xl md:text-3xl px-8"
              style={{ color: textColor, transition: "color 0.8s ease" }}
            >
              {typedLyrics}
            </Typography>
          </>
        ) : (
          <Typography variant="h3" style={{ color: textColor }}>
            Loading...
          </Typography>
        )}

        {/* Refresh Button */}
        <IconButton
          onClick={loadNewTrack}
          size="large"
          className="hover:text-purple-400 transition-colors duration-500"
          style={{ color: textColor }}
        >
          <RefreshIcon fontSize="inherit" />
        </IconButton>
      </Paper>
    </div>
  );
}
