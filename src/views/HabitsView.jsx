import React, { useEffect, useMemo, useState } from "react";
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
  const { habits = [], setHabits, isDarkMode = true } = useDashboard();

  const [habitName, setHabitName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Coding");
  const [categoryFilter, setCategoryFilter] = useState("All");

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
    ? "bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
    : "bg-white/85 backdrop-blur-xl border border-black/10 text-zinc-900 shadow-lg";

  return (
    <div
      className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      {/* Add New Habit Bar */}
      <form
        onSubmit={handleAddHabit}
        className={`relative p-4 sm:p-6 rounded-3xl ${cardClass} overflow-hidden space-y-3.5`}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            placeholder="New habit (e.g., 60 Min Focused Coding, Daily CTF Practice)..."
            className="flex-1 h-12 px-5 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-xs sm:text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!habitName.trim()}
            className="h-12 px-6 rounded-full bg-white hover:bg-white/85 disabled:opacity-40 text-xs sm:text-sm font-medium text-[#2f2f33] flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-sm"
          >
            <Plus size={16} />
            <span>Add Habit</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {HABIT_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-8 px-3.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  active
                    ? "bg-white text-[#2f2f33] border-white"
                    : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.14] text-[#b9becf] hover:text-white"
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
              className={`h-9 px-4 rounded-full text-xs font-medium border transition cursor-pointer backdrop-blur-md ${
                categoryFilter === cat
                  ? "bg-white text-[#2f2f33] border-white"
                  : "bg-white/[0.06] border-white/[0.14] text-[#b9becf] hover:text-white hover:bg-white/[0.12]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="text-xs font-medium text-[#b9becf]">
          {visibleHabits.length} {visibleHabits.length === 1 ? "Habit" : "Habits"}
        </span>
      </div>

      {/* Habit Cards with 21-Day Consistency Heatmap */}
      {visibleHabits.length === 0 ? (
        <div className={`p-10 rounded-3xl ${cardClass} text-center space-y-2`}>
          <Sparkles size={26} className="mx-auto text-cyan-300/80" />
          <p className="text-sm text-[#b9becf]">
            No habits in this category yet. Add one above to start tracking.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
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
                className={`p-5 sm:p-6 rounded-3xl ${cardClass} transition-all space-y-4 ${
                  doneToday ? "border-emerald-400/40" : ""
                }`}
              >
                {/* Top Row: Habit Title, Stats & Today Check-in Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3
                        className={`text-base sm:text-lg font-medium truncate ${
                          doneToday ? "text-emerald-200" : "text-[#eef0f6]"
                        }`}
                      >
                        {habit.name}
                      </h3>

                      {habit.category && (
                        <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-white/[0.08] border border-white/[0.14] text-[11px] font-medium text-[#b9becf]">
                          <Tag size={10} />
                          <span>{habit.category}</span>
                        </span>
                      )}
                    </div>

                    {/* Habit Metrics Row */}
                    <div className="flex flex-wrap items-center gap-3.5 text-xs text-[#b9becf]">
                      <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                        <Flame size={13} />
                        <span>{currentStreak}d current</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-cyan-200">
                        <Trophy size={12} />
                        <span>{bestStreak}d best</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-[#b9becf]">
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
                      className={`h-10 px-4 rounded-full border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                        doneToday
                          ? "bg-emerald-400/20 border-emerald-300/50 text-emerald-200"
                          : "bg-white/[0.08] hover:bg-white/[0.15] border-white/[0.16] text-[#eef0f6]"
                      }`}
                    >
                      <Check size={14} strokeWidth={2.4} />
                      <span>{doneToday ? "Done Today" : "Check In"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteHabit(habit.id)}
                      title="Delete habit"
                      className="h-10 w-10 rounded-full bg-white/[0.06] hover:bg-rose-500/15 border border-white/[0.14] hover:border-rose-400/35 text-[#b9becf] hover:text-rose-200 flex items-center justify-center transition cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* 21-Day Consistency Heatmap Bar */}
                <div className="pt-3.5 border-t border-white/[0.1]">
                  <div className="flex items-center justify-between text-[11px] text-[#b9becf] mb-2.5">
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
                          className={`h-8 rounded-xl border flex items-center justify-center text-[11px] font-medium transition cursor-pointer ${
                            checked
                              ? "bg-white text-[#2f2f33] border-white shadow-sm"
                              : day.isToday
                              ? "bg-white/[0.1] border-cyan-300/50 text-cyan-200"
                              : "bg-white/[0.04] hover:bg-white/[0.1] border-white/[0.12] text-[#b9becf]"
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