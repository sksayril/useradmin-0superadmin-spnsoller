import React from "react";
import Image from "next/image";

interface CardBackdropImageProps {
  src: string;
  alt?: string;
  tone?: "light" | "dark";
}

/** Full-bleed card background image with hover solar highlight glow and readable scrim. */
export function CardBackdropImage({
  src,
  alt = "",
  tone = "light",
}: CardBackdropImageProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 480px"
        className="object-cover opacity-55 transition-all duration-500 group-hover:scale-105 group-hover:opacity-70"
      />
      {tone === "dark" ? (
        <div className="absolute inset-0 bg-gradient-to-br from-[#032413]/70 via-[#04341C]/60 to-[#064A25]/62 backdrop-blur-[2px] transition-colors duration-300 group-hover:from-[#043018]/60 group-hover:to-[#085A2E]/55" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-[#FFFDF2]/50 to-[#ECFDF3]/52 backdrop-blur-[2px] transition-colors duration-300 group-hover:via-[#FEF9C3]/45 group-hover:to-[#FEF3C7]/45" />
      )}
      {/* Golden Sun Highlight Sheen & Border Glow on Hover */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-200/0 to-amber-300/0 opacity-0 ring-1 ring-inset ring-transparent transition-all duration-300 group-hover:via-amber-200/20 group-hover:to-yellow-200/35 group-hover:opacity-100 group-hover:ring-amber-300/80 group-hover:shadow-[inset_0_0_36px_rgba(253,224,71,0.30)]" />
    </div>
  );
}
