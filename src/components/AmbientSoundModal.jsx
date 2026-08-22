import { useState, useRef } from 'react';
import { X, CloudRain, Trees, Waves, Flame, Coffee, Wind, Volume2 } from 'lucide-react';

const soundTracks = [
  {
    id: 'rain',
    name: 'Gentle Rain',
    icon: CloudRain,
    color: 'text-sky-400',
    src: 'https://assets.mixkit.co/active_storage/sfx/1253/1253-preview.mp3'
  },
  {
    id: 'waves',
    name: 'Ocean Waves',
    icon: Waves,
    color: 'text-cyan-400',
    src: 'https://assets.mixkit.co/active_storage/sfx/1189/1189-preview.mp3'
  },
  {
    id: 'fire',
    name: 'Campfire',
    icon: Flame,
    color: 'text-amber-400',
    src: 'https://assets.mixkit.co/active_storage/sfx/1247/1247-preview.mp3'
  },
  {
    id: 'forest',
    name: 'Deep Forest',
    icon: Trees,
    color: 'text-emerald-400',
    src: 'https://assets.mixkit.co/active_storage/sfx/2437/2437-preview.mp3'
  },
  {
    id: 'wind',
    name: 'Soft Wind',
    icon: Wind,
    color: 'text-indigo-400',
    src: 'https://assets.mixkit.co/active_storage/sfx/1254/1254-preview.mp3'
  },
  {
    id: 'cafe',
    name: 'Cafe Ambience',
    icon: Coffee,
    color: 'text-orange-400',
    src: 'https://assets.mixkit.co/active_storage/sfx/204/204-preview.mp3'
  }
];

export default function AmbientSoundModal({ isOpen, onClose }) {
  const [activeSounds, setActiveSounds] = useState({});
  const [masterVolume, setMasterVolume] = useState(0.5);
  const audioRefs = useRef({});

  if (!isOpen) return null;

  const toggleSound = (id) => {
    setActiveSounds((prev) => {
      const isCurrentlyActive = !!prev[id];
      const audio = audioRefs.current[id];

      if (audio) {
        if (!isCurrentlyActive) {
          audio.volume = masterVolume;
          audio.play().catch(() => {});
        } else {
          audio.pause();
        }
      }

      return {
        ...prev,
        [id]: !isCurrentlyActive
      };
    });
  };

  const handleVolumeChange = (newVolume) => {
    setMasterVolume(newVolume);
    Object.keys(activeSounds).forEach((id) => {
      if (activeSounds[id] && audioRefs.current[id]) {
        audioRefs.current[id].volume = newVolume;
      }
    });
  };

  const stopAll = () => {
    Object.keys(audioRefs.current).forEach((id) => {
      if (audioRefs.current[id]) {
        audioRefs.current[id].pause();
      }
    });
    setActiveSounds({});
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4 animate-fade-in">
      <div className="w-full max-w-lg p-6 rounded-3xl glass-ui text-white shadow-2xl relative border border-white/20">
        {/* Hidden Audio Elements */}
        {soundTracks.map((sound) => (
          <audio
            key={sound.id}
            ref={(el) => (audioRefs.current[sound.id] = el)}
            src={sound.src}
            loop
            preload="none"
          />
        ))}

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h3 className="text-lg font-bold">Ambient Focus Sounds</h3>
            <p className="text-[11px] text-gray-400">Mix & match soothing background noise for deep work</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Sounds Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-5">
          {soundTracks.map((sound) => {
            const Icon = sound.icon;
            const isPlaying = !!activeSounds[sound.id];

            return (
              <button
                key={sound.id}
                onClick={() => toggleSound(sound.id)}
                className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all border cursor-pointer ${
                  isPlaying
                    ? 'bg-purple-600/30 border-purple-400 shadow-lg shadow-purple-600/30 scale-105'
                    : 'bg-black/20 border-white/5 hover:border-white/20 opacity-70 hover:opacity-100'
                }`}
              >
                <div className={`p-2.5 rounded-xl bg-white/10 ${sound.color}`}>
                  <Icon size={20} />
                </div>
                <div className="text-center">
                  <span className="text-xs font-semibold block">{sound.name}</span>
                  <span className="text-[10px] text-purple-300 font-mono">
                    {isPlaying ? '● Playing' : 'Idle'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Master Volume Slider & Controls */}
        <div className="p-3.5 rounded-2xl bg-black/25 border border-white/5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-gray-300">
            <span className="flex items-center gap-1.5 font-medium">
              <Volume2 size={15} className="text-purple-400" /> Master Volume
            </span>
            <span className="font-mono text-purple-300 font-bold">{Math.round(masterVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={masterVolume}
            onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10 mt-4">
          <button
            onClick={stopAll}
            className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-medium hover:bg-rose-500/30 transition cursor-pointer"
          >
            Mute All
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-xs font-bold hover:opacity-90 transition cursor-pointer shadow-lg shadow-purple-600/30"
          >
            Keep Playing in Background
          </button>
        </div>
      </div>
    </div>
  );
}