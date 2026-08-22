import { useState, useEffect, useRef } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  ChevronLeft, 
  Calendar as CalendarIcon, 
  Plus, 
  Trash2, 
  Check, 
  Clock 
} from 'lucide-react';

const defaultSchedule = [
  { id: 1, time: '08:00 AM - 09:30 AM', task: 'Morning Focus & Core Technical Study', tag: 'High Priority' },
  { id: 2, time: '10:00 AM - 12:30 PM', task: 'Main Project Feature Development & Coding', tag: 'Work' },
  { id: 3, time: '02:00 PM - 03:30 PM', task: 'Code Review, Debugging & GitHub Commit', tag: 'Dev' },
  { id: 4, time: '05:00 PM - 06:00 PM', task: 'Exercise & Offline Break', tag: 'Personal' }
];

export default function PlannerView() {
  const { setActiveTab } = useDashboard();
  
  // Safe Array Initialization
  const [plans, setPlans] = useState(() => {
    try {
      const saved = localStorage.getItem('dash_planner');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // JSON parse fail hone par default array load hoga
    }
    return defaultSchedule;
  });

  const [timeInput, setTimeInput] = useState('');
  const [taskInput, setTaskInput] = useState('');
  const [tagInput, setTagInput] = useState('Work');
  const [savedStatus, setSavedStatus] = useState(false);

  const isFirstMount = useRef(true);

  // Sync to localStorage safely
  useEffect(() => {
    if (Array.isArray(plans)) {
      localStorage.setItem('dash_planner', JSON.stringify(plans));
    }

    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const timer = setTimeout(() => {
      setSavedStatus(true);
      const hideTimer = setTimeout(() => setSavedStatus(false), 1200);
      return () => clearTimeout(hideTimer);
    }, 0);

    return () => clearTimeout(timer);
  }, [plans]);

  const handleAddPlan = (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;

    const newSlot = {
      id: Date.now(),
      time: timeInput.trim() || 'Flexible Time',
      task: taskInput.trim(),
      tag: tagInput
    };

    setPlans((prev) => (Array.isArray(prev) ? [...prev, newSlot] : [newSlot]));
    setTimeInput('');
    setTaskInput('');
  };

  const handleDeletePlan = (id) => {
    setPlans((prev) => (Array.isArray(prev) ? prev.filter((p) => p.id !== id) : []));
  };

  const handleClearAll = () => {
    if (window.confirm('Clear all schedule items?')) {
      setPlans([]);
    }
  };

  const safePlans = Array.isArray(plans) ? plans : [];

  return (
    <div className="space-y-6 text-white animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('Home')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-xs font-semibold transition cursor-pointer"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <CalendarIcon size={20} className="text-sky-400" /> Daily Time-Blocked Planner
        </h2>
        <div className="flex items-center gap-2">
          {savedStatus && (
            <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              <Check size={13} /> Auto-Saved
            </span>
          )}
        </div>
      </div>

      {/* Add Slot Form */}
      <form onSubmit={handleAddPlan} className="p-4 md:p-5 rounded-3xl glass-ui border border-white/15 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] text-gray-300 font-semibold mb-1 block">Time Slot</label>
            <input
              type="text"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              placeholder="e.g., 09:00 AM - 10:30 AM"
              className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-sky-400 text-xs"
            />
          </div>

          <div>
            <label className="text-[11px] text-gray-300 font-semibold mb-1 block">Task / Focus Objective</label>
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="What are you working on?"
              className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-sky-400 text-xs"
              required
            />
          </div>

          <div>
            <label className="text-[11px] text-gray-300 font-semibold mb-1 block">Category Tag</label>
            <select
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-sky-400 text-xs"
            >
              <option value="Work" className="bg-gray-900 text-white">Work / Dev</option>
              <option value="High Priority" className="bg-gray-900 text-white">High Priority</option>
              <option value="Study" className="bg-gray-900 text-white">Study & Research</option>
              <option value="Personal" className="bg-gray-900 text-white">Personal / Health</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 font-bold text-xs hover:opacity-90 transition flex items-center gap-1.5 shadow-lg shadow-sky-600/30 cursor-pointer"
          >
            <Plus size={14} /> Add Block
          </button>
        </div>
      </form>

      {/* Schedule Time-Blocks List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Scheduled Blocks ({safePlans.length})
          </span>
          {safePlans.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-[11px] text-rose-400 hover:text-rose-300 transition cursor-pointer"
            >
              Clear Schedule
            </button>
          )}
        </div>

        {safePlans.length === 0 ? (
          <div className="p-8 text-center glass-ui rounded-3xl border border-white/10 text-gray-400 text-xs">
            No time-blocked slots added for today. Click above to plan your day! 📅
          </div>
        ) : (
          safePlans.map((slot) => (
            <div
              key={slot.id}
              className="p-4 rounded-2xl glass-ui border border-white/10 hover:border-white/20 transition flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-2 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-400/20 shrink-0">
                  <Clock size={16} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-sky-300 font-mono">{slot.time}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300 font-medium">
                      {slot.tag}
                    </span>
                  </div>
                  <p className="text-xs text-gray-200 mt-0.5 font-medium truncate">{slot.task}</p>
                </div>
              </div>

              <button
                onClick={() => handleDeletePlan(slot.id)}
                className="p-2 rounded-xl hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 transition cursor-pointer shrink-0 opacity-80 group-hover:opacity-100"
                title="Delete block"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}