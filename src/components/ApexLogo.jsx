export default function ApexLogo({ size = 28, showText = true, className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Geometric Gradient Apex Icon */}
      <div 
        className="relative flex items-center justify-center shrink-0 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-sky-500 p-1.5 shadow-lg shadow-purple-500/25 border border-white/20"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full text-white"
        >
          {/* Apex Chevron */}
          <path
            d="M12 3L3 18H8L12 10.5L16 18H21L12 3Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          {/* Inner Spark */}
          <path
            d="M12 13L9.5 18H14.5L12 13Z"
            fill="#38BDF8"
          />
        </svg>
      </div>

      {showText && (
        <span className="text-base font-black tracking-wider uppercase bg-gradient-to-r from-white via-purple-200 to-sky-400 bg-clip-text text-transparent font-sans leading-none">
          Apex<span className="text-purple-400 font-extrabold">Flow</span>
        </span>
      )}
    </div>
  );
}