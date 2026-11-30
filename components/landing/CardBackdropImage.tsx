import React from "react";
import Image from "next/image";

interface CardBackdropImageProps {
  src: string;
  alt?: string;
  tone?: "light" | "dark";
}

/** Full-bleed card background image with subtle hover zoom and readable scrim overlay. */
export function CardBackdropImage({
  src,
  alt = "",
  tone = "light",
}: CardBackdropImageProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 480px"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {tone === "dark" ? (
        <div className="absolute inset-0 bg-gradient-to-br from-[#032413]/88 via-[#04341C]/82 to-[#064A25]/84" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-white/92 via-white/86 to-[#ECFDF3]/84" />
      )}
    </div>
  );
}
