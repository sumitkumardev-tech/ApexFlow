import React, { useEffect, useMemo, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
} from "lucide-react";

const PLANNER_STORAGE_KEY = "apex_daily_planner_v1";

const BLOCK_CATEGORIES = [
  { label: "Deep Work", color: "text-cyan-300 border-cyan-400/40 bg-cyan-500/15" },
  { label: "Coding", color: "text-indigo-300 border-indigo-400/40 bg-indigo-500/15" },
  { label: "Study", color: "text-fuchsia-300 border-fuchsia-400/40 bg-fuchsia-500/15" },
  { label: "Meeting", color: "text-amber-300 border-amber-400/40 bg-amber-500/15" },
  { label: "Break", color: "text-emerald-300 border-emerald-400/40 bg-emerald-500/15" },
];

function getTodayIso() {
  return new Date().toISOString().split("T")[0];
}

function loadPlannerData() {
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch {
    // Fallback
  }
  const today = getTodayIso();
  return {
    [today]: [
      {
        id: 1,
        startTime: "09:00",
        endTime: "10:30",
        title: "Deep Focus Architecture & Coding Sprint",
        category: "Deep Work",
        completed: false,
      },
      {
        id: 2,
        startTime: "11:00",
        endTime: "12:00",
        title: "Review Pending Tasks & Pull Requests",
        category: "Coding",
        completed: false,
      },
    ],
  };
}

export default function PlannerView() {
  const { isDarkMode } = useDashboard();

  const [selectedDate, setSelectedDate] = useState(getTodayIso);
  const [scheduleMap, setScheduleMap] = useState(loadPlannerData);

  // Composer inputs
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("15:00");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Deep Work");

  useEffect(() => {
    try {
      localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(scheduleMap));
    } catch {
      // Ignore storage quota issues
    }
  }, [scheduleMap]);

  const dayBlocks = useMemo(() => {
    const list = Array.isArray(scheduleMap[selectedDate])
      ? scheduleMap[selectedDate]
      : [];
    return [...list].sort((a, b) =>
      (a.startTime || "").localeCompare(b.startTime || "")
    );
  }, [scheduleMap, selectedDate]);

  const shiftDate = (offsetDays) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + offsetDays);
    setSelectedDate(d.toISOString().split("T")[0]);
  };

  const formattedDateLabel = useMemo(() => {
    const d = new Date(`${selectedDate}T00:00:00`);
    const isToday = selectedDate === getTodayIso();
    const label = d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    return isToday ? `Today • ${label}` : label;
  }, [selectedDate]);

  const handleAddBlock = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const newBlock = {
      id: Date.now(),
      startTime: startTime || "09:00",
      endTime: endTime || "10:00",
      title: cleanTitle,
      category,
      completed: false,
    };

    setScheduleMap((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newBlock],
    }));

    setTitle("");
  };

  const handleToggleBlock = (blockId) => {
    setScheduleMap((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map((b) =>
        b.id === blockId ? { ...b, completed: !b.completed } : b
      ),
    }));
  };

  const handleDeleteBlock = (blockId) => {
    setScheduleMap((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter((b) => b.id !== blockId),
    }));
  };

  const getCategoryStyle = (catName) => {
    const found = BLOCK_CATEGORIES.find((c) => c.label === catName);
    return found
      ? found.color
      : "text-cyan-300 border-cyan-400/40 bg-cyan-500/15";
  };

  const cardClass = isDarkMode
    ? "bg-[#0B0C12]/88 glass-ui border border-white/15 text-white shadow-2xl"
    : "bg-white/85 glass-ui-light border border-black/10 text-zinc-900 shadow-lg";

  return (
    <div className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in">
      {/* Add Time-Block Composer Card (Top Dashboard Header Removed) */}
      <form
        onSubmit={handleAddBlock}
        className={`relative p-4 sm:p-5 rounded-3xl ${cardClass} overflow-hidden space-y-3.5`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

        {/* Date Switcher Strip */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              title="Previous Day"
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>

            <span className="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-xs font-mono font-bold text-cyan-200">
              {formattedDateLabel}
            </span>

            <button
              type="button"
              onClick={() => shiftDate(1)}
              title="Next Day"
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {selectedDate !== getTodayIso() && (
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayIso())}
              className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[11px] font-semibold text-zinc-300 transition cursor-pointer"
            >
              Jump to Today
            </button>
          )}
        </div>

        {/* Time & Task Inputs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex items-center gap-2">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-3 py-2.5 rounded-2xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs font-mono text-white focus:outline-none"
            />
            <span className="text-xs text-zinc-500 font-mono">to</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="px-3 py-2.5 rounded-2xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs font-mono text-white focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Schedule a time block..."
            className="flex-1 px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!title.trim()}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 disabled:opacity-40 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-lg"
          >
            <Plus size={16} />
            <span>Add Block</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {BLOCK_CATEGORIES.map((cat) => {
            const active = category === cat.label;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => setCategory(cat.label)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? cat.color
                    : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </form>

      {/* Time-Blocked Timeline Feed */}
      <div className={`p-5 rounded-3xl ${cardClass} space-y-3`}>
        {dayBlocks.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Sparkles size={26} className="mx-auto text-cyan-400/65" />
            <p className="text-xs text-zinc-400">
              No time blocks scheduled for this day. Add one above to structure
              your hours.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {dayBlocks.map((block) => (
              <div
                key={block.id}
                className={`group p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  block.completed
                    ? "bg-emerald-500/[0.06] border-emerald-400/25 opacity-75"
                    : "bg-white/[0.03] hover:bg-white/[0.06] border-white/10"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleToggleBlock(block.id)}
                    className="cursor-pointer shrink-0"
                  >
                    {block.completed ? (
                      <CheckCircle2 size={20} className="text-emerald-400" />
                    ) : (
                      <Circle
                        size={20}
                        className="text-zinc-500 group-hover:text-cyan-300 transition"
                      />
                    )}
                  </button>

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono font-bold text-cyan-300 shrink-0">
                    <Clock size={12} />
                    <span>
                      {block.startTime} – {block.endTime}
                    </span>
                  </div>

                  <p
                    className={`text-xs sm:text-sm font-bold truncate ${
                      block.completed
                        ? "line-through text-zinc-400"
                        : "text-white"
                    }`}
                  >
                    {block.title}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  {block.category && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-mono font-semibold ${getCategoryStyle(
                        block.category
                      )}`}
                    >
                      <Tag size={9} />
                      <span>{block.category}</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteBlock(block.id)}
                    title="Delete time block"
                    className="p-1.5 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/15 transition cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}