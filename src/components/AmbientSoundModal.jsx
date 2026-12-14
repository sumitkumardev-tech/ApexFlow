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
    color: "text-sky-400",
    activeCard:
      "border-sky-400/70 bg-gradient-to-br from-sky-500/20 to-cyan-500/15 shadow-[0_0_24px_rgba(56,189,248,0.22)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1253/1253-preview.mp3",
  },
  {
    id: "waves",
    name: "Ocean Waves",
    icon: Waves,
    color: "text-cyan-400",
    activeCard:
      "border-cyan-400/70 bg-gradient-to-br from-cyan-500/20 to-teal-500/15 shadow-[0_0_24px_rgba(34,211,238,0.22)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1189/1189-preview.mp3",
  },
  {
    id: "fire",
    name: "Campfire",
    icon: Flame,
    color: "text-amber-400",
    activeCard:
      "border-amber-400/70 bg-gradient-to-br from-amber-500/20 to-orange-500/15 shadow-[0_0_24px_rgba(245,158,11,0.22)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1247/1247-preview.mp3",
  },
  {
    id: "forest",
    name: "Deep Forest",
    icon: Trees,
    color: "text-emerald-400",
    activeCard:
      "border-emerald-400/70 bg-gradient-to-br from-emerald-500/20 to-teal-500/15 shadow-[0_0_24px_rgba(16,185,129,0.22)]",
    src: "https://assets.mixkit.co/active_storage/sfx/2437/2437-preview.mp3",
  },
  {
    id: "wind",
    name: "Soft Wind",
    icon: Wind,
    color: "text-indigo-400",
    activeCard:
      "border-indigo-400/70 bg-gradient-to-br from-indigo-500/20 to-purple-500/15 shadow-[0_0_24px_rgba(99,102,241,0.22)]",
    src: "https://assets.mixkit.co/active_storage/sfx/1254/1254-preview.mp3",
  },
  {
    id: "cafe",
    name: "Cafe Ambience",
    icon: Coffee,
    color: "text-fuchsia-400",
    activeCard:
      "border-fuchsia-400/70 bg-gradient-to-br from-fuchsia-500/20 to-purple-500/15 shadow-[0_0_24px_rgba(217,70,239,0.22)]",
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

  // Sync audio playback & effective volume whenever state changes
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

  // Escape key & scroll lock when modal is visible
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
    <>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md px-4 py-6 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-3xl bg-[#0B0C12]/90 glass-ui text-white border border-white/15 p-6 md:p-7 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Top Gradient Accent Hairline */}
            <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

            {/* Ambient Glows */}
            <div className="pointer-events-none absolute -top-20 -left-20 w-48 h-48 rounded-full bg-cyan-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-fuchsia-500/15 blur-3xl" />

            {/* Modal Header */}
            <div className="relative z-10 flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3
                    id="ambient-modal-title"
                    className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white to-zinc-300 bg-clip-text text-transparent"
                  >
                    Ambient Focus Mixer
                  </h3>
                  {activeCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                      {activeCount} Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Layer soothing soundscapes and fine-tune individual volumes
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-2 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/25 text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Focus Presets */}
            <div className="relative z-10 flex flex-wrap items-center gap-2 mt-4">
              <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1 mr-1">
                <Sparkles size={12} className="text-cyan-400" /> Presets:
              </span>
              {MIX_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.mix)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 hover:border-cyan-400/40 text-zinc-300 hover:text-cyan-200 transition cursor-pointer"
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
                        : "bg-white/[0.03] border-white/10 hover:border-white/25 hover:bg-white/[0.06] opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div
                        className={`p-2.5 rounded-xl bg-white/[0.08] border border-white/10 ${sound.color}`}
                      >
                        <Icon size={20} />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-white block">
                          {sound.name}
                        </span>
                        <span
                          className={`text-[10px] font-mono ${
                            isPlaying ? "text-emerald-300" : "text-zinc-500"
                          }`}
                        >
                          {isPlaying ? "● Playing" : "Tap to play"}
                        </span>
                      </div>
                    </div>

                    {/* Individual Track Volume Slider when Active */}
                    {isPlaying && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full pt-1.5 border-t border-white/10 flex items-center gap-1.5"
                      >
                        <Sliders size={11} className="text-zinc-400 shrink-0" />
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
                          className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Master Volume Slider */}
            <div className="relative z-10 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-300">
                <span className="flex items-center gap-1.5 font-medium">
                  <Volume2 size={15} className="text-cyan-400" />
                  <span>Master Volume</span>
                </span>
                <span className="font-mono text-cyan-300 font-bold">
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
                className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Footer Actions */}
            <div className="relative z-10 flex items-center justify-between gap-3 pt-4 border-t border-white/10 mt-4">
              <button
                type="button"
                onClick={stopAll}
                disabled={activeCount === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-40 disabled:pointer-events-none text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer"
              >
                <VolumeX size={14} />
                <span>Mute All</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white text-xs font-bold shadow-lg shadow-indigo-500/25 transition cursor-pointer"
              >
                Keep Playing in Background
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}