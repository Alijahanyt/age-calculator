"use client";

import React, { useState, useEffect, useRef } from "react";
import { Paper, IconButton } from "@mui/material";
import ShuffleIcon from "@mui/icons-material/Shuffle";

const songs = [
  {
    title: "No Surprises",
    artist: "Radiohead",
    color: "#2a2f36",
    album: "https://upload.wikimedia.org/wikipedia/en/1/10/Radiohead-OKComputer.jpg",
    lyrics: [
      "A heart that's full up like a landfill",
      "Such a pretty house and such a pretty garden",
      "No alarms and no surprises",
    ],
  },
  {
    title: "Digital Love",
    artist: "Daft Punk",
    color: "#1e1c2c",
    album: "https://upload.wikimedia.org/wikipedia/en/4/4b/Discovery_-_Daft_Punk.png",
    lyrics: [
      "Last night I had a dream about you",
      "In this dream, I'm dancing right beside you",
      "Digital love, a sweet emotion",
    ],
  },
  {
    title: "Nightcall",
    artist: "Kavinsky",
    color: "#0f1015",
    album: "https://upload.wikimedia.org/wikipedia/en/6/6e/Kavinsky_OutRun_cover.png",
    lyrics: [
      "I'm giving you a nightcall",
      "To tell you how I feel",
      "I want to drive you through the night",
    ],
  },
];

export default function MusicVibes() {
  const [currentSong, setCurrentSong] = useState(songs[0]);
  const [currentLyric, setCurrentLyric] = useState("");
  const [lyricVisible, setLyricVisible] = useState(true);
  const lyricInterval = useRef(null);
  const cursorRef = useRef(null);

  // Rotate lyrics
  useEffect(() => {
    let index = 0;
    setCurrentLyric(currentSong.lyrics[index]);
    lyricInterval.current = setInterval(() => {
      index = (index + 1) % currentSong.lyrics.length;
      setLyricVisible(false);
      setTimeout(() => {
        setCurrentLyric(currentSong.lyrics[index]);
        setLyricVisible(true);
      }, 500);
    }, 5000);
    return () => clearInterval(lyricInterval.current);
  }, [currentSong]);

  // Cursor fade
  useEffect(() => {
    const handleMouseMove = () => {
      if (cursorRef.current) {
        cursorRef.current.style.opacity = 1;
        clearTimeout(cursorRef.current.timeout);
        cursorRef.current.timeout = setTimeout(() => {
          cursorRef.current.style.opacity = 0;
        }, 1500);
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Shuffle song
  const shuffleSong = () => {
    const newSong = songs[Math.floor(Math.random() * songs.length)];
    setCurrentSong(newSong);
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: currentSong.color, transition: "background 1s" }}
    >
      {/* Film Grain */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05] animate-grain"
        style={{
          backgroundImage: `url("data:image/svg+xml;utf8,
            <svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>
              <filter id='n'>
                <feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4'/>
              </filter>
              <rect width='200' height='200' filter='url(%23n)'/>
            </svg>")`,
        }}
      />

      {/* Custom Cursor */}
      <div
        ref={cursorRef}
        className="fixed w-4 h-4 bg-violet-400 rounded-full pointer-events-none transition-opacity duration-300"
      ></div>

      {/* Album Art with Parallax Drift */}
      <div className="relative z-10">
        <img
          src={currentSong.album}
          alt={currentSong.title}
          className="w-80 h-80 object-cover rounded-3xl shadow-2xl transform transition-transform duration-500 hover:scale-105 hover:rotate-1"
        />
      </div>

      {/* Lyrics */}
      <Paper
        elevation={4}
        className="relative z-20 mt-8 p-6 rounded-3xl max-w-xl w-full text-center"
        style={{
          backgroundColor: "rgba(30, 30, 40, 0.8)",
          backdropFilter: "blur(10px)",
        }}
      >
        <h2 className="text-2xl text-violet-400 font-bold mb-2">
          {currentSong.title} — {currentSong.artist}
        </h2>
        <p
          className={`text-xl text-white transition-opacity duration-500 ${
            lyricVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          {currentLyric}
        </p>
        <div className="flex justify-center mt-4">
          <IconButton onClick={shuffleSong} color="secondary">
            <ShuffleIcon />
          </IconButton>
        </div>
      </Paper>

      {/* Audio Visualizer (Pitch Wave) */}
      <div className="absolute bottom-8 w-full flex justify-center">
        <div className="flex items-end gap-1">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="w-1 h-4 bg-violet-400 animate-pulse"
              style={{ animationDelay: `${i * 0.1}s` }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
