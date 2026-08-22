import { useState, useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  ChevronLeft, 
  Flame, 
  Plus, 
  Trash2, 
  Check, 
  Trophy, 
  TrendingUp, 
  Award,
  Zap,
  Sparkles
} from 'lucide-react';

const categories = ['Coding', 'Focus', 'Health', 'Learning', 'Personal'];

export default function HabitsView() {
  const { setActiveTab, habits, setHabits } = useDashboard();
  const [habitName, setHabitName] = useState('');
  const [category, setCategory] = useState('Coding');

  // Generate last 7 days keys (YYYY-MM-DD)
  const last7Days = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.getDate();
      days.push({ key, label, dayNum, isToday: i === 0 });
    }
    return days;
  }, []);

  const todayKey = last7Days[6].key;

  // Toggle habit for a given day
  const toggleHabitDay = (habitId, dayKey) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const currentHistory = h.history || {};
        const isDone = !!currentHistory[dayKey];
        const nextHistory = { ...currentHistory, [dayKey]: !isDone };

        // Calculate dynamic streak backwards from today
        let streakCount = 0;
        const checkDate = new Date();
        while (true) {
          const k = checkDate.toISOString().split('T')[0];
          if (nextHistory[k]) {
            streakCount++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            // allow current day pending without breaking previous streak
            if (k === todayKey && !nextHistory[k]) {
              checkDate.setDate(checkDate.getDate() - 1);
              const prevKey = checkDate.toISOString().split('T')[0];
              if (nextHistory[prevKey]) {
                checkDate.setDate(checkDate.getDate() - 1);
                streakCount++;
                continue;
              }
            }
            break;
          }
        }

        return {
          ...h,
          history: nextHistory,
          streak: streakCount
        };
      })
    );
  };

  const handleAddHabit = (e) => {
    e.preventDefault();
    if (!habitName.trim()) return;

    const newHabit = {
      id: Date.now(),
      name: habitName.trim(),
      category,
      streak: 0,
      history: {}
    };

    setHabits((prev) => [...prev, newHabit]);
    setHabitName('');
  };

  const handleDeleteHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  // Completion metrics for today
  const todayCompletedCount = habits.filter((h) => h.history && h.history[todayKey]).length;
  const completionPercentage = habits.length > 0 ? Math.round((todayCompletedCount / habits.length) * 100) : 0;
  const bestStreak = habits.reduce((max, h) => (h.streak > max ? h.streak : max), 0);

  return (
    <div className="space-y-6 text-white animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('Home')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-xs font-semibold transition cursor-pointer"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Zap size={22} className="text-amber-400" /> Daily Habits & Streak Matrix
        </h2>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-600/30 border border-purple-400/30 text-xs text-purple-300 font-semibold font-mono">
          <Flame size={14} className="text-orange-400" /> Best: {bestStreak} Days
        </div>
      </div>

      {/* Overview Analytics Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl glass-ui border border-white/15 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Today's Progress</div>
            <div className="text-2xl font-black text-white mt-0.5">{completionPercentage}%</div>
            <div className="text-[11px] text-emerald-400 font-semibold mt-0.5">
              {todayCompletedCount} of {habits.length} routines done
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-400/30 font-bold font-mono text-sm">
            {completionPercentage}%
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-ui border border-white/15 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Active Streaks</div>
            <div className="text-2xl font-black text-orange-400 mt-0.5 flex items-center gap-1">
              <Flame size={22} /> {habits.filter((h) => h.streak > 0).length} Habits
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5">Consistency compounding daily</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-400/30">
            <TrendingUp size={22} />
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-ui border border-white/15 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Discipline Level</div>
            <div className="text-lg font-bold text-purple-300 mt-0.5">
              {completionPercentage === 100 ? 'Unstoppable 🚀' : completionPercentage >= 50 ? 'In The Flow ⚡' : 'Building Momentum 🌱'}
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5">1% daily compounding rule</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-400/30">
            <Trophy size={22} />
          </div>
        </div>
      </div>

      {/* Add Habit Form */}
      <form onSubmit={handleAddHabit} className="p-4 md:p-5 rounded-3xl glass-ui border border-white/15 flex flex-col md:flex-row items-center gap-3">
        <input
          type="text"
          value={habitName}
          onChange={(e) => setHabitName(e.target.value)}
          placeholder="New Habit (e.g. 2 LeetCode Problems, 20 Min Reading, Morning Walk)..."
          className="flex-1 w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 text-xs"
          required
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full md:w-36 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-purple-400 text-xs shrink-0"
        >
          {categories.map((c) => (
            <option key={c} value={c} className="bg-gray-900 text-white">{c}</option>
          ))}
        </select>
        <button
          type="submit"
          className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-bold text-xs hover:opacity-90 transition flex items-center justify-center gap-1.5 shadow-lg shadow-purple-600/30 cursor-pointer shrink-0"
        >
          <Plus size={14} /> Add Habit
        </button>
      </form>

      {/* 7-Day Habit Matrix Table */}
      <div className="p-4 md:p-6 rounded-3xl glass-ui border border-white/15 overflow-x-auto">
        <div className="min-w-[620px]">
          {/* Header Row */}
          <div className="grid grid-cols-12 gap-2 pb-3 mb-3 border-b border-white/10 text-xs font-semibold text-gray-400 items-center">
            <div className="col-span-4 uppercase tracking-wider text-[11px]">Habit & Category</div>
            <div className="col-span-2 text-center uppercase tracking-wider text-[11px]">Streak</div>
            <div className="col-span-5 grid grid-cols-7 gap-1 text-center">
              {last7Days.map((d) => (
                <div key={d.key} className={`flex flex-col items-center ${d.isToday ? 'text-purple-300 font-bold' : ''}`}>
                  <span className="text-[10px]">{d.label}</span>
                  <span className="text-[11px] opacity-80">{d.dayNum}</span>
                </div>
              ))}
            </div>
            <div className="col-span-1 text-right"></div>
          </div>

          {/* Habit Rows */}
          {habits.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-xs">
              No habits created yet. Add your first routine above! 🚀
            </div>
          ) : (
            habits.map((habit) => (
              <div
                key={habit.id}
                className="grid grid-cols-12 gap-2 py-3 items-center border-b border-white/5 last:border-0 hover:bg-white/5 rounded-xl px-1 transition"
              >
                {/* Habit Info */}
                <div className="col-span-4 min-w-0 pr-2">
                  <div className="font-bold text-xs text-white truncate">{habit.name}</div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300 font-medium mt-0.5 inline-block">
                    {habit.category}
                  </span>
                </div>

                {/* Streak Badge */}
                <div className="col-span-2 flex items-center justify-center">
                  <span className={`flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-1 rounded-xl border ${
                    habit.streak > 0 
                      ? 'bg-orange-500/20 border-orange-500/30 text-orange-300' 
                      : 'bg-black/30 border-white/10 text-gray-400'
                  }`}>
                    <Flame size={13} className={habit.streak > 0 ? 'text-orange-400' : 'text-gray-500'} />
                    {habit.streak}d
                  </span>
                </div>

                {/* 7 Checkboxes */}
                <div className="col-span-5 grid grid-cols-7 gap-1">
                  {last7Days.map((d) => {
                    const isChecked = !!(habit.history && habit.history[d.key]);
                    return (
                      <button
                        key={d.key}
                        onClick={() => toggleHabitDay(habit.id, d.key)}
                        className={`h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                          isChecked
                            ? 'bg-gradient-to-tr from-emerald-500 to-teal-500 border-emerald-400 text-white shadow-md shadow-emerald-500/20 scale-100'
                            : 'bg-black/30 border-white/10 hover:border-white/30 text-transparent'
                        }`}
                        title={`${habit.name} on ${d.key}`}
                      >
                        <Check size={14} className={isChecked ? 'opacity-100 stroke-[3]' : 'opacity-0'} />
                      </button>
                    );
                  })}
                </div>

                {/* Delete Button */}
                <div className="col-span-1 flex justify-end">
                  <button
                    onClick={() => handleDeleteHabit(habit.id)}
                    className="p-1.5 rounded-xl hover:bg-rose-500/20 text-gray-500 hover:text-rose-400 transition cursor-pointer"
                    title="Delete Habit"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}