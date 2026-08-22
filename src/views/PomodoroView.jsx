import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { ChevronLeft, Play, Pause, RotateCcw } from 'lucide-react';

export default function PomodoroView() {
  const { setActiveTab, pomoSeconds, setPomoSeconds, isPomoRunning, setIsPomoRunning } = useDashboard();
  const [minutes, setMinutes] = useState(25);

  const handleApplyDuration = (e) => {
    e.preventDefault();
    const total = parseInt(minutes || 0) * 60;
    if (total > 0) {
      setPomoSeconds(total);
      setIsPomoRunning(false);
    }
  };

  const formatTime = (totalSec) => {
    const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-6 text-white animate-fade-in max-w-xl mx-auto flex flex-col items-center">
      <div className="w-full flex items-center justify-between">
        <button
          onClick={() => setActiveTab('Home')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-sm transition"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-2xl font-bold tracking-tight">Pomodoro Timer</h2>
        <div className="w-16" />
      </div>

      <div className="w-64 h-64 rounded-full border-4 border-purple-500/60 glass-ui flex flex-col items-center justify-center shadow-2xl my-4 relative">
        <div className="text-4xl font-extrabold font-mono tracking-wider">{formatTime(pomoSeconds)}</div>
        <span className="text-xs uppercase tracking-widest text-purple-300 font-semibold mt-1">Focus</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsPomoRunning(!isPomoRunning)}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-semibold hover:opacity-90 transition flex items-center gap-2 shadow-lg cursor-pointer"
        >
          {isPomoRunning ? <Pause size={16} /> : <Play size={16} />}
          <span>{isPomoRunning ? 'Pause' : 'Start'}</span>
        </button>
        <button
          onClick={() => {
            setIsPomoRunning(false);
            setPomoSeconds(25 * 60);
          }}
          className="px-5 py-2.5 rounded-xl glass-ui hover:bg-white/15 transition flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
      </div>

      <form onSubmit={handleApplyDuration} className="w-full p-5 rounded-2xl glass-ui mt-6 space-y-4">
        <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider text-center">Session Duration</h3>
        <div className="flex justify-center">
          <div className="w-32">
            <label className="text-[11px] text-gray-400 block mb-1 text-center">Minutes</label>
            <input
              type="number"
              min="1"
              max="120"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-white text-center focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-purple-600/70 hover:bg-purple-600 text-sm font-semibold transition cursor-pointer"
        >
          Apply Duration
        </button>
      </form>
    </div>
  );
}