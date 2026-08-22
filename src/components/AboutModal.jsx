//import React from 'react';
import { X, Code2, Sparkles, Heart, CheckCircle } from 'lucide-react';

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const features = [
    'Glassmorphic UI with Dynamic Day/Night & Wallpapers',
    'Real-time Synced Pomodoro Focus Engine',
    'Interactive Todo List & Hourly Daily Planner',
    'Live Geolocation Weather Tracking',
    'Full Offline Persistence with LocalStorage'
  ];

  const techStack = ['React.js', 'Tailwind CSS', 'Lucide Icons', 'Web Audio API', 'Open-Meteo API'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4 animate-fade-in">
      <div className="w-full max-w-lg p-6 md:p-8 rounded-3xl glass-ui text-white shadow-2xl relative border border-white/20">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center font-bold text-white text-lg shadow-lg">
            ✓
          </div>
          <div>
            <h3 className="text-xl font-extrabold tracking-tight">Productivity Dashboard</h3>
            <p className="text-xs text-purple-300 font-medium">v1.0.0 • Modern Focus Suite</p>
          </div>
        </div>

        <p className="text-xs text-gray-300 leading-relaxed mb-4">
          A minimalist, distraction-free productivity environment crafted for developers, creators, and students to plan routines and maintain deep focus.
        </p>

        <div className="space-y-1.5 my-4 p-3.5 rounded-2xl bg-black/25 border border-white/5">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
            <Sparkles size={13} className="text-amber-400" /> Core Capabilities
          </h4>
          <div className="grid grid-cols-1 gap-1.5">
            {features.map((feat, i) => (
              <div key={i} className="flex items-center gap-2 text-[11px] text-gray-200">
                <CheckCircle size={12} className="text-emerald-400 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="my-4">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
            <Code2 size={13} className="text-sky-400" /> Built With
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {techStack.map((tech) => (
              <span key={tech} className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-white/10 border border-white/10 text-gray-200">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10 text-[11px]">
          <span className="text-gray-400 flex items-center gap-1">
            Built with <Heart size={12} className="text-rose-400 fill-rose-400" /> for creators
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-purple-600/80 hover:bg-purple-600 font-semibold transition text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}