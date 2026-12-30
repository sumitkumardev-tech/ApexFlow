import React, { useEffect, useRef, useState } from "react";
import {
  X,
  CloudRain,
  Trees,
  Waves,
  Flame,
  Coffee,
  Wind,
  Volume2,
  VolumeX,
  Sliders,
  Sparkles,
} from "lucide-react";

const SOUND_TRACKS = [
  {
    id: "rain",
    name: "Gentle Rain",
    icon: CloudRain,
    color: "text-sky-300",
    activeCard:
      "border-sky-300/60 bg-sky-400/15 shadow-[0_0_24px_rgba(56,189,248,0.18)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1253/1253-preview.mp3",
  },
  {
    id: "waves",
    name: "Ocean Waves",
    icon: Waves,
    color: "text-cyan-300",
    activeCard:
      "border-cyan-300/60 bg-cyan-400/15 shadow-[0_0_24px_rgba(34,211,238,0.18)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1189/1189-preview.mp3",
  },
  {
    id: "fire",
    name: "Campfire",
    icon: Flame,
    color: "text-amber-300",
    activeCard:
      "border-amber-300/60 bg-amber-400/15 shadow-[0_0_24px_rgba(245,158,11,0.18)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1247/1247-preview.mp3",
  },
  {
    id: "forest",
    name: "Deep Forest",
    icon: Trees,
    color: "text-emerald-300",
    activeCard:
      "border-emerald-300/60 bg-emerald-400/15 shadow-[0_0_24px_rgba(16,185,129,0.18)]",
    src: "https://assets.mixkit.co/active_storage/sfx/2437/2437-preview.mp3",
  },
  {
    id: "wind",
    name: "Soft Wind",
    icon: Wind,
    color: "text-indigo-300",
    activeCard:
      "border-indigo-300/60 bg-indigo-400/15 shadow-[0_0_24px_rgba(99,102,241,0.18)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1254/1254-preview.mp3",
  },
  {
    id: "cafe",
    name: "Cafe Ambience",
    icon: Coffee,
    color: "text-fuchsia-300",
    activeCard:
      "border-fuchsia-300/60 bg-fuchsia-400/15 shadow-[0_0_24px_rgba(217,70,239,0.18)]",
    src: "https://assets.mixkit.co/active_storage/sfx/204/204-preview.mp3",
  },
];

const MIX_PRESETS = [
  { label: "Rainy Cafe", mix: { rain: 0.75, cafe: 0.45 } },
  { label: "Cozy Cabin", mix: { fire: 0.8, rain: 0.5, wind: 0.35 } },
  { label: "Ocean Breeze", mix: { waves: 0.8, wind: 0.4 } },
];

export default function AmbientSoundModal({ isOpen, onClose }) {
  const [activeSounds, setActiveSounds] = useState({});
  const [trackVolumes, setTrackVolumes] = useState({
    rain: 0.75,
    waves: 0.75,
    fire: 0.75,
    forest: 0.75,
    wind: 0.65,
    cafe: 0.65,
  });
  const [masterVolume, setMasterVolume] = useState(0.6);
  const audioRefs = useRef({});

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

  useEffect(() => {
    SOUND_TRACKS.forEach(({ id }) => {
      const audio = audioRefs.current[id];
      if (!audio) return;

      const isPlaying = !!activeSounds[id];
      const effectiveVolume = Math.min(
        1,
        Math.max(0, (trackVolumes[id] ?? 0.75) * masterVolume)
      );

      audio.volume = effectiveVolume;

      if (isPlaying && audio.paused) {
        audio.play().catch(() => {});
      } else if (!isPlaying && !audio.paused) {
        audio.pause();
      }
    });
  }, [activeSounds, trackVolumes, masterVolume]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const toggleSound = (id) => {
    setActiveSounds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleTrackVolume = (id, val) => {
    setTrackVolumes((prev) => ({
      ...prev,
      [id]: val,
    }));
  };

  const applyPreset = (mix) => {
    const nextActive = {};
    const nextVols = { ...trackVolumes };

    Object.entries(mix).forEach(([id, vol]) => {
      nextActive[id] = true;
      nextVols[id] = vol;
    });

    setTrackVolumes(nextVols);
    setActiveSounds(nextActive);
  };

  const stopAll = () => {
    setActiveSounds({});
  };

  const activeCount = Object.values(activeSounds).filter(Boolean).length;

  return (
    <div style={{ fontFamily: '"Onest", sans-serif' }}>
      {/* Persistent Audio Elements (Always mounted so audio keeps playing when modal closes) */}
      <div className="hidden" aria-hidden="true">
        {SOUND_TRACKS.map((sound) => (
          <audio
            key={sound.id}
            ref={(el) => {
              audioRefs.current[sound.id] = el;
            }}
            src={sound.src}
            loop
            preload="none"
          />
        ))}
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ambient-modal-title"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04050c]/80 backdrop-blur-xl px-4 py-6 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-3xl bg-white/[0.06] backdrop-blur-2xl text-[#eef0f6] border border-white/[0.16] p-6 md:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.68)] overflow-hidden"
          >
            {/* Ambient Glows */}
            <div className="pointer-events-none absolute -top-24 -left-24 w-56 h-56 rounded-full bg-cyan-500/[0.12] blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-56 h-56 rounded-full bg-fuchsia-500/[0.12] blur-[100px]" />

            {/* Modal Header */}
            <div className="relative z-10 flex items-start justify-between gap-4 pb-4 border-b border-white/[0.12]">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3
                    id="ambient-modal-title"
                    className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-[#eef0f6]"
                  >
                    Ambient Focus Mixer
                  </h3>
                  {activeCount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-400/15 border border-emerald-300/40 text-emerald-200 tabular-nums">
                      {activeCount} Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#b9becf] mt-0.5">
                  Layer soothing soundscapes and fine-tune individual volumes
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="h-9 w-9 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.14] text-[#b9becf] hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Focus Presets */}
            <div className="relative z-10 flex flex-wrap items-center gap-2 mt-4">
              <span className="text-xs font-medium text-[#b9becf] flex items-center gap-1.5 mr-1">
                <Sparkles size={13} className="text-cyan-300" /> Presets:
              </span>
              {MIX_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.mix)}
                  className="h-8 px-3.5 rounded-full text-xs font-medium bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#eef0f6] transition cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Sounds Grid */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 my-4">
              {SOUND_TRACKS.map((sound) => {
                const Icon = sound.icon;
                const isPlaying = !!activeSounds[sound.id];
                const vol = trackVolumes[sound.id] ?? 0.75;

                return (
                  <div
                    key={sound.id}
                    onClick={() => toggleSound(sound.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleSound(sound.id);
                      }
                    }}
                    className={`p-3.5 rounded-2xl flex flex-col items-center justify-between gap-2.5 transition-all duration-200 border cursor-pointer select-none ${
                      isPlaying
                        ? sound.activeCard
                        : "bg-[#04050c]/55 border-white/[0.12] hover:border-white/25 hover:bg-white/[0.08] opacity-85 hover:opacity-100"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div
                        className={`h-10 w-10 rounded-full bg-white/[0.08] border border-white/[0.14] flex items-center justify-center ${sound.color}`}
                      >
                        <Icon size={19} />
                      </div>
                      <div>
                        <span className="text-xs font-medium text-[#eef0f6] block">
                          {sound.name}
                        </span>
                        <span
                          className={`text-[11px] ${
                            isPlaying ? "text-emerald-200" : "text-[#b9becf]/70"
                          }`}
                        >
                          {isPlaying ? "Playing" : "Tap to play"}
                        </span>
                      </div>
                    </div>

                    {isPlaying && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full pt-1.5 border-t border-white/[0.12] flex items-center gap-1.5"
                      >
                        <Sliders size={11} className="text-[#b9becf] shrink-0" />
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.05"
                          value={vol}
                          onChange={(e) =>
                            handleTrackVolume(sound.id, parseFloat(e.target.value))
                          }
                          aria-label={`${sound.name} volume`}
                          className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Master Volume Slider */}
            <div className="relative z-10 p-4 rounded-2xl bg-[#04050c]/55 border border-white/[0.12] space-y-2">
              <div className="flex items-center justify-between text-xs text-[#eef0f6]">
                <span className="flex items-center gap-2 font-medium">
                  <Volume2 size={15} className="text-cyan-300" />
                  <span>Master Volume</span>
                </span>
                <span className="font-medium text-[#b9becf] tabular-nums">
                  {Math.round(masterVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={masterVolume}
                onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                aria-label="Master Volume"
                className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-white"
              />
            </div>

            {/* Footer Actions */}
            <div className="relative z-10 flex items-center justify-between gap-3 pt-4 border-t border-white/[0.12] mt-4">
              <button
                type="button"
                onClick={stopAll}
                disabled={activeCount === 0}
                className="h-10 inline-flex items-center gap-1.5 px-4 rounded-full bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-40 disabled:pointer-events-none text-rose-200 border border-rose-400/35 text-xs font-medium transition cursor-pointer"
              >
                <VolumeX size={14} />
                <span>Mute All</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="h-10 px-5 rounded-full bg-white hover:bg-white/85 text-[#2f2f33] text-xs font-medium shadow-sm transition cursor-pointer"
              >
                Keep Playing in Background
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}