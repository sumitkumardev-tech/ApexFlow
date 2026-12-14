import React, { useId } from "react";

export default function ApexLogo({
  size = 32,
  showText = true,
  subtitle = "",
  className = "",
}) {
  const uid = useId();
  const chevronGradId = `apex-chevron-${uid}`;
  const sparkGradId = `apex-spark-${uid}`;

  const textSizeClass =
    size >= 40
      ? "text-xl"
      : size >= 32
      ? "text-lg"
      : "text-base";

  return (
    <div
      className={`group inline-flex items-center gap-2.5 select-none ${className}`}
    >
      {/* Cyber-Glassmorphic Geometric Apex Icon */}
      <div
        className="relative flex items-center justify-center shrink-0 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 p-[1.5px] shadow-[0_0_20px_rgba(99,102,241,0.35)] group-hover:shadow-[0_0_26px_rgba(34,211,238,0.5)] transition-all duration-300 group-hover:scale-105"
        style={{ width: size, height: size }}
      >
        <div className="relative flex items-center justify-center w-full h-full rounded-[10.5px] bg-[#0B0C12]/90 backdrop-blur-md p-1.5 overflow-hidden">
          {/* Subtle Top Specular Shine */}
          <div className="pointer-events-none absolute inset-x-1 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            <defs>
              <linearGradient
                id={chevronGradId}
                x1="3"
                y1="3"
                x2="21"
                y2="18"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#E0E7FF" />
                <stop offset="100%" stopColor="#A5F3FC" />
              </linearGradient>

              <linearGradient
                id={sparkGradId}
                x1="9.5"
                y1="13"
                x2="14.5"
                y2="18"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#E879F9" />
              </linearGradient>
            </defs>

            {/* Primary Apex Chevron */}
            <path
              d="M12 3L3 18.5H7.8L12 10.8L16.2 18.5H21L12 3Z"
              fill={`url(#${chevronGradId})`}
            />

            {/* Inner Cyber Core Spark */}
            <path
              d="M12 13.2L9.4 18.5H14.6L12 13.2Z"
              fill={`url(#${sparkGradId})`}
            />
          </svg>
        </div>
      </div>

      {/* Brand Wordmark */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`${textSizeClass} font-black tracking-wider uppercase bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400 bg-clip-text text-transparent`}
          >
            ApexFlow
          </span>
          {subtitle && (
            <span className="mt-0.5 text-[9px] font-mono font-semibold tracking-[0.2em] uppercase text-zinc-400">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}