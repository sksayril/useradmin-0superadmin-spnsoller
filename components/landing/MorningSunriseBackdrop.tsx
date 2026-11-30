"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Full-viewport centered Morning Sunrise background with an interactive
 * foreground Sun spotlight that follows the user's hover position and
 * illuminates hovered cards and content.
 */
export function MorningSunriseBackdrop({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: 0.5, y: 0.18 });
  const currentPos = useRef({ x: 0.5, y: 0.18 });

  const playState = isPaused ? "paused" : "running";

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frameId = 0;

    const updateFrame = () => {
      const ease = prefersReduced ? 1 : 0.14;
      currentPos.current.x +=
        (targetPos.current.x - currentPos.current.x) * ease;
      currentPos.current.y +=
        (targetPos.current.y - currentPos.current.y) * ease;

      if (wrapperRef.current) {
        wrapperRef.current.style.setProperty(
          "--sun-x",
          `${(currentPos.current.x * 100).toFixed(2)}%`
        );
        wrapperRef.current.style.setProperty(
          "--sun-y",
          `${(currentPos.current.y * 100).toFixed(2)}%`
        );
      }

      frameId = window.requestAnimationFrame(updateFrame);
    };

    frameId = window.requestAnimationFrame(updateFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    targetPos.current = {
      x: Math.min(1, Math.max(0, e.clientX / width)),
      y: Math.min(1, Math.max(0, e.clientY / height)),
    };
    if (!isHovering) setIsHovering(true);
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    targetPos.current = { x: 0.5, y: 0.18 };
  };

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--sun-x": "50%",
          "--sun-y": "18%",
        } as React.CSSProperties
      }
      className="relative min-h-screen w-full overflow-x-clip"
    >
      {/* Fixed Centered Morning Sky & Rising Sun Layer */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Dawn Horizon Gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #BCE7F5 0%, #E6F7FA 38%, #FEF3C7 72%, #FED766 100%)",
          }}
        />

        {/* Animated Fresh Morning Sky Crossfade */}
        <div
          className="animate-morning-sky absolute inset-0"
          style={{
            animationPlayState: playState,
            background:
              "linear-gradient(180deg, #7CC6DF 0%, #CDEEF6 45%, #FFFBEB 82%, #FDE68A 100%)",
          }}
        />

        {/* Centered Rising Morning Sun */}
        <div
          className="animate-morning-orbit absolute left-1/2 top-[11%] flex h-44 w-44 items-center justify-center sm:top-[12%] sm:h-56 sm:w-56"
          style={{ animationPlayState: playState }}
        >
          <svg
            viewBox="0 0 220 220"
            className="animate-corona-spin absolute inset-0 h-full w-full text-amber-300/75"
            style={{ animationPlayState: playState }}
            fill="none"
          >
            {Array.from({ length: 16 }).map((_, idx) => (
              <line
                key={idx}
                x1="110"
                y1="6"
                x2="110"
                y2="28"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${idx * 22.5} 110 110)`}
              />
            ))}
          </svg>

          <div className="absolute h-36 w-36 rounded-full bg-amber-300/45 blur-2xl sm:h-44 sm:w-44" />

          <div
            className="relative h-24 w-24 rounded-full sm:h-28 sm:w-28"
            style={{
              background:
                "radial-gradient(circle at 40% 35%, #FFFDF5 0%, #FEF08A 35%, #FED766 68%, #F59E0B 100%)",
              boxShadow:
                "0 0 36px 18px rgba(254, 215, 102, 0.60), 0 0 110px 55px rgba(251, 191, 36, 0.32)",
            }}
          />
        </div>
      </div>

      {/* Page Content Layer */}
      <div className="relative z-10">{children}</div>

      {/* Foreground Hover-Reactive Sun & Sunlight Highlight Layer (in front of content, non-blocking) */}
      <div
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        aria-hidden="true"
      >
        {/* Ambient Centered Morning Rays */}
        <div
          className="animate-morning-rays absolute left-1/2 top-0 h-[120%] w-[150%]"
          style={{
            animationPlayState: playState,
            background:
              "radial-gradient(circle at 50% 16%, rgba(254, 240, 138, 0.24) 0%, rgba(254, 215, 102, 0.12) 28%, transparent 72%)",
            mixBlendMode: "soft-light",
          }}
        />

        {/* Hover Spotlight Cone Illuminating Hovered Content */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${
            isHovering ? "opacity-100" : "opacity-35"
          }`}
          style={{
            background:
              "radial-gradient(360px circle at var(--sun-x) var(--sun-y), rgba(255, 247, 194, 0.42) 0%, rgba(254, 215, 102, 0.22) 32%, rgba(251, 191, 36, 0.08) 56%, transparent 78%)",
            mixBlendMode: "screen",
          }}
        />

        {/* Foreground Glowing Sun Orb Following Hover */}
        <div
          className={`absolute flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-opacity duration-300 ${
            isHovering ? "opacity-95 scale-100" : "opacity-0 scale-75"
          }`}
          style={{
            left: "var(--sun-x)",
            top: "var(--sun-y)",
          }}
        >
          {/* Rotating Foreground Sun Rays */}
          <svg
            viewBox="0 0 120 120"
            className="animate-corona-spin absolute inset-0 h-full w-full text-amber-300/65"
            style={{ animationPlayState: playState }}
            fill="none"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <line
                key={idx}
                x1="60"
                y1="4"
                x2="60"
                y2="16"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                transform={`rotate(${idx * 30} 60 60)`}
              />
            ))}
          </svg>

          {/* Soft Golden Halo */}
          <div className="absolute h-20 w-20 rounded-full bg-amber-300/35 blur-md" />

          {/* Translucent Glowing Front Sun Disc */}
          <div
            className="relative h-11 w-11 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 38% 35%, rgba(255,253,240,0.92) 0%, rgba(254,240,138,0.72) 45%, rgba(251,191,36,0.40) 80%, transparent 100%)",
              boxShadow:
                "0 0 28px 12px rgba(254, 215, 102, 0.45), 0 0 70px 28px rgba(251, 191, 36, 0.25)",
            }}
          />
        </div>
      </div>

      {/* Pause / Play Sunrise Button */}
      <button
        type="button"
        onClick={() => setIsPaused((prev) => !prev)}
        aria-label={
          isPaused
            ? "Play morning sunrise animation"
            : "Pause morning sunrise animation"
        }
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-slate-950/85 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-amber-200 shadow-lg backdrop-blur-md transition-colors hover:bg-emerald-950 cursor-pointer"
      >
        <span
          className={`h-2 w-2 rounded-full ${isPaused ? "bg-slate-400" : "bg-amber-300 animate-pulse"
            }`}
        />
        <span>{isPaused ? "Play Sun" : "Pause Sun"}</span>
      </button>
    </div>
  );
}
