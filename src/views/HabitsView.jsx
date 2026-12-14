import React, { useMemo, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  Flame,
  Plus,
  Check,
  Trash2,
  Sparkles,
  Tag,
  Trophy,
  CalendarDays,
} from "lucide-react";

const HABIT_CATEGORIES = ["Coding", "Focus", "Health", "Study", "Mindset"];

function getLastNDays(n = 21) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split("T")[0];
    days.push({
      iso,
      shortDay: d.toLocaleDateString("en-US", { weekday: "short" }),
      dateNum: d.getDate(),
      monthShort: d.toLocaleDateString("en-US", { month: "short" }),
      isToday: i === 0,
    });
  }
  return days;
}

function calculateCurrentStreak(history = {}) {
  let count = 0;
  const cursor = new Date();
  while (true) {
    const key = cursor.toISOString().split("T")[0];
    if (history[key]) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return count;
}

function calculateBestStreak(history = {}) {
  const dates = Object.keys(history)
    .filter((k) => history[k])
    .sort();
  if (dates.length === 0) return 0;

  let best = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      current++;
      if (current > best) best = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return best;
}

export default function HabitsView() {
  const { habits = [], setHabits, isDarkMode } = useDashboard();

  const [habitName, setHabitName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Coding");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const safeHabits = Array.isArray(habits) ? habits : [];
  const last21Days = useMemo(() => getLastNDays(21), []);
  const todayIso = last21Days[last21Days.length - 1].iso;

  const handleAddHabit = (e) => {
    e.preventDefault();
    const cleanName = habitName.trim();
    if (!cleanName) return;

    const newHabit = {
      id: Date.now(),
      name: cleanName,
      category: selectedCategory,
      streak: 0,
      history: {},
    };

    setHabits((prev) => [newHabit, ...(Array.isArray(prev) ? prev : [])]);
    setHabitName("");
  };

  const handleToggleDay = (habitId, dateIso) => {
    setHabits((prev) =>
      (Array.isArray(prev) ? prev : []).map((h) => {
        if (h.id !== habitId) return h;
        const nextHistory = { ...(h.history || {}) };
        if (nextHistory[dateIso]) {
          delete nextHistory[dateIso];
        } else {
          nextHistory[dateIso] = true;
        }
        return {
          ...h,
          history: nextHistory,
          streak: calculateCurrentStreak(nextHistory),
        };
      })
    );
  };

  const handleDeleteHabit = (habitId) => {
    setHabits((prev) =>
      (Array.isArray(prev) ? prev : []).filter((h) => h.id !== habitId)
    );
  };

  const visibleHabits =
    categoryFilter === "All"
      ? safeHabits
      : safeHabits.filter(
          (h) =>
            (h.category || "Focus").toLowerCase() ===
            categoryFilter.toLowerCase()
        );

  const cardClass = isDarkMode
    ? "bg-[#0B0C12]/88 glass-ui border border-white/15 text-white shadow-2xl"
    : "bg-white/85 glass-ui-light border border-black/10 text-zinc-900 shadow-lg";

  return (
    <div className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in">
      {/* Add New Habit Bar (Top Dashboard Header Removed) */}
      <form
        onSubmit={handleAddHabit}
        className={`relative p-4 sm:p-5 rounded-3xl ${cardClass} overflow-hidden space-y-3`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            placeholder="New habit (e.g., 60 Min Focused Coding, Daily CTF Practice)..."
            className="flex-1 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!habitName.trim()}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 disabled:opacity-40 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-lg"
          >
            <Plus size={16} />
            <span>Add Habit</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {HABIT_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                    : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </form>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...HABIT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                categoryFilter === cat
                  ? "bg-indigo-500/25 border-indigo-400/50 text-indigo-200"
                  : "bg-[#0B0C12]/70 border-white/10 text-zinc-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="text-[11px] font-mono text-zinc-400">
          {visibleHabits.length} {visibleHabits.length === 1 ? "Habit" : "Habits"}
        </span>
      </div>

      {/* Habit Cards with 21-Day Consistency Heatmap */}
      {visibleHabits.length === 0 ? (
        <div className={`p-10 rounded-3xl ${cardClass} text-center space-y-2`}>
          <Sparkles size={26} className="mx-auto text-cyan-400/70" />
          <p className="text-xs text-zinc-400">
            No habits in this category yet. Add one above to start tracking.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {visibleHabits.map((habit) => {
            const history = habit.history || {};
            const doneToday = Boolean(history[todayIso]);
            const currentStreak = calculateCurrentStreak(history);
            const bestStreak = Math.max(
              currentStreak,
              calculateBestStreak(history)
            );
            const totalCompletions = Object.values(history).filter(Boolean)
              .length;

            return (
              <div
                key={habit.id}
                className={`p-4 sm:p-5 rounded-3xl ${cardClass} transition-all space-y-4 ${
                  doneToday ? "border-emerald-400/35" : ""
                }`}
              >
                {/* Top Row: Habit Title, Stats & Today Check-in Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3
                        className={`text-base font-extrabold truncate ${
                          doneToday ? "text-emerald-200" : "text-white"
                        }`}
                      >
                        {habit.name}
                      </h3>

                      {habit.category && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-mono text-cyan-300">
                          <Tag size={9} />
                          <span>{habit.category}</span>
                        </span>
                      )}
                    </div>

                    {/* Habit Metrics Row */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                        <Flame size={13} />
                        <span>{currentStreak}d current</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-indigo-300">
                        <Trophy size={12} />
                        <span>{bestStreak}d best</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-zinc-400">
                        <CalendarDays size={12} />
                        <span>{totalCompletions} total</span>
                      </span>
                    </div>
                  </div>

                  {/* Right Actions: Check-in Today + Delete */}
                  <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleDay(habit.id, todayIso)}
                      className={`px-4 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                        doneToday
                          ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.22)]"
                          : "bg-white/[0.05] hover:bg-cyan-500/15 border-white/15 hover:border-cyan-400/45 text-zinc-200 hover:text-cyan-200"
                      }`}
                    >
                      <Check size={14} strokeWidth={2.5} />
                      <span>{doneToday ? "Done Today" : "Check In"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteHabit(habit.id)}
                      title="Delete habit"
                      className="p-2 rounded-2xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-zinc-400 hover:text-rose-300 transition cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* 21-Day Consistency Heatmap Bar */}
                <div className="pt-3 border-t border-white/[0.07]">
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mb-2">
                    <span>21-Day Consistency</span>
                    <span>Click any day to toggle</span>
                  </div>

                  <div className="grid grid-cols-7 sm:grid-cols-21 gap-1.5">
                    {last21Days.map((day) => {
                      const checked = Boolean(history[day.iso]);
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => handleToggleDay(habit.id, day.iso)}
                          title={`${day.shortDay}, ${day.monthShort} ${day.dateNum}`}
                          className={`h-7 rounded-lg border flex items-center justify-center text-[10px] font-mono font-bold transition cursor-pointer ${
                            checked
                              ? "bg-gradient-to-br from-cyan-400/35 to-emerald-500/40 border-emerald-400/60 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                              : day.isToday
                              ? "bg-white/[0.06] border-cyan-400/45 text-cyan-200"
                              : "bg-white/[0.025] hover:bg-white/[0.07] border-white/10 text-zinc-500"
                          }`}
                        >
                          {day.dateNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}