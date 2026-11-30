"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

const TARGET_VOLUME = 0.38;

/**
 * Looping morning birdsong background audio player with soft fade-in,
 * automatic browser-gesture unlock, and a floating play/mute pill.
 */
export function MorningBirdAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const userPausedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);

  const clearFade = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const fadeToVolume = useCallback((target: number, onComplete?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    clearFade();

    const step = target > audio.volume ? 0.03 : -0.05;
    fadeTimerRef.current = window.setInterval(() => {
      if (!audioRef.current) {
        clearFade();
        return;
      }
      const next = audioRef.current.volume + step;
      if ((step > 0 && next >= target) || (step < 0 && next <= target)) {
        audioRef.current.volume = target;
        clearFade();
        onComplete?.();
      } else {
        audioRef.current.volume = Math.max(0, Math.min(1, next));
      }
    }, 45);
  }, []);

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current) return false;

    try {
      audio.volume = 0.02;
      await audio.play();
      setIsPlaying(true);
      fadeToVolume(TARGET_VOLUME);
      return true;
    } catch {
      setIsPlaying(false);
      return false;
    }
  }, [fadeToVolume]);

  useEffect(() => {
    let unlocked = false;

    const tryUnlock = async () => {
      if (unlocked || userPausedRef.current) return;
      const ok = await startPlayback();
      if (ok) {
        unlocked = true;
        window.removeEventListener("pointerdown", tryUnlock);
        window.removeEventListener("keydown", tryUnlock);
      }
    };

    // Attempt immediate autoplay; if blocked by browser policy, start on first user gesture
    void tryUnlock();
    window.addEventListener("pointerdown", tryUnlock, { passive: true });
    window.addEventListener("keydown", tryUnlock, { passive: true });

    return () => {
      clearFade();
      window.removeEventListener("pointerdown", tryUnlock);
      window.removeEventListener("keydown", tryUnlock);
    };
  }, [startPlayback]);

  const toggleSound = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      userPausedRef.current = true;
      setIsPlaying(false);
      fadeToVolume(0, () => {
        audio.pause();
      });
    } else {
      userPausedRef.current = false;
      await startPlayback();
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/morning-birdsong.mp3"
        loop
        preload="auto"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={toggleSound}
        aria-label={
          isPlaying
            ? "Mute morning birdsong background audio"
            : "Play morning birdsong background audio"
        }
        className="fixed bottom-4 left-4 z-50 inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/60 bg-slate-950/85 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-amber-200 shadow-lg backdrop-blur-md transition-colors hover:bg-emerald-950"
      >
        <span className="flex items-end gap-0.5" aria-hidden="true">
          <span
            className={`w-0.5 rounded-full bg-amber-300 transition-all ${
              isPlaying ? "h-3 animate-pulse" : "h-1.5 opacity-50"
            }`}
          />
          <span
            className={`w-0.5 rounded-full bg-amber-200 transition-all ${
              isPlaying ? "h-4 animate-pulse [animation-delay:150ms]" : "h-2 opacity-50"
            }`}
          />
          <span
            className={`w-0.5 rounded-full bg-amber-300 transition-all ${
              isPlaying ? "h-2.5 animate-pulse [animation-delay:300ms]" : "h-1.5 opacity-50"
            }`}
          />
        </span>
        <span>{isPlaying ? "Morning Birds On" : "Play Morning Birds"}</span>
      </button>
    </>
  );
}
