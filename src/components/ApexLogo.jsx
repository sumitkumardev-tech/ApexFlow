import React, { useEffect } from "react";

export default function ApexLogo({
  size = 32,
  showText = true,
  subtitle = "",
  className = "",
}) {
  useEffect(() => {
    const fontId = "apex-onest-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Onest:wght@400;500&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const iconSize = Math.max(14, Math.round(size * 0.56));
  const textSizeClass =
    size >= 40 ? "text-xl" : size >= 32 ? "text-[17px]" : "text-sm";

  return (
    <div
      style={{ fontFamily: '"Onest", sans-serif' }}
      className={`group inline-flex items-center gap-2.5 select-none ${className}`}
    >
      {/* Glassmorphic FlowLogo Wave Mark Icon */}
      <div
        className="relative flex items-center justify-center shrink-0 rounded-full bg-white/[0.08] border border-white/[0.16] text-[#eef0f6] backdrop-blur-xl transition-colors duration-200 group-hover:bg-white/[0.14] group-hover:border-white/[0.28]"
        style={{ width: size, height: size }}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2.5 9c2.5 0 2.5 4.2 5 4.2S10 9 12 9s2.5 4.2 5 4.2S19.5 9 21.5 9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M2.5 15c2.5 0 2.5 4.2 5 4.2S10 15 12 15s2.5 4.2 5 4.2S19.5 15 21.5 15"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      </div>

      {/* Brand Wordmark */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`${textSizeClass} font-medium tracking-[-0.01em] text-[#eef0f6]`}
          >
            ApexFlow
          </span>
          {subtitle && (
            <span className="mt-0.5 text-[10px] font-medium tracking-[0.14em] uppercase text-[#b9becf]">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}