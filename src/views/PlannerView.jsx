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
  Calendar as CalendarIcon,
} from "lucide-react";

const PLANNER_STORAGE_KEY = "apex_daily_planner_v1";

const BLOCK_CATEGORIES = [
  { label: "Deep Work", color: "text-cyan-200 border-cyan-300/40 bg-cyan-400/15" },
  { label: "Coding", color: "text-indigo-200 border-indigo-300/40 bg-indigo-400/15" },
  { label: "Study", color: "text-fuchsia-200 border-fuchsia-300/40 bg-fuchsia-400/15" },
  { label: "Meeting", color: "text-amber-200 border-amber-300/40 bg-amber-400/15" },
  { label: "Break", color: "text-emerald-200 border-emerald-300/40 bg-emerald-400/15" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Fixed Indian culture dates (MM-DD) + key movable festival dates (YYYY-MM-DD)
const FIXED_INDIAN_FESTIVALS = {
  "01-14": "Makar Sankranti / Pongal",
  "01-26": "Republic Day",
  "08-15": "Independence Day",
  "10-02": "Gandhi Jayanti",
  "12-25": "Christmas",
};

const DATED_INDIAN_FESTIVALS = {
  "2026-03-04": "Holi",
  "2026-08-28": "Raksha Bandhan",
  "2026-09-04": "Janmashtami",
  "2026-10-20": "Dussehra",
  "2026-11-08": "Diwali",
  "2027-01-14": "Makar Sankranti / Pongal",
  "2027-03-22": "Holi",
  "2027-08-17": "Raksha Bandhan",
  "2027-08-25": "Janmashtami",
  "2027-10-10": "Dussehra",
  "2027-10-29": "Diwali",
};

function getIndianFestival(isoDate) {
  if (!isoDate) return "";
  if (DATED_INDIAN_FESTIVALS[isoDate]) return DATED_INDIAN_FESTIVALS[isoDate];
  const mmdd = isoDate.slice(5);
  return FIXED_INDIAN_FESTIVALS[mmdd] || "";
}

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getTodayIso() {
  return toIsoDate(new Date());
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
  const { isDarkMode = true } = useDashboard();

  const [selectedDate, setSelectedDate] = useState(getTodayIso);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [scheduleMap, setScheduleMap] = useState(loadPlannerData);

  // Composer inputs
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("15:00");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Deep Work");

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
    try {
      localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(scheduleMap));
    } catch {
      // Ignore storage quota issues
    }
  }, [scheduleMap]);

  const selectDateAndSyncMonth = (iso) => {
    setSelectedDate(iso);
    const [y, m] = iso.split("-").map(Number);
    if (y && m) {
      setCalendarMonth(new Date(y, m - 1, 1));
    }
  };

  const dayBlocks = useMemo(() => {
    const list = Array.isArray(scheduleMap[selectedDate])
      ? scheduleMap[selectedDate]
      : [];
    return [...list].sort((a, b) =>
      (a.startTime || "").localeCompare(b.startTime || "")
    );
  }, [scheduleMap, selectedDate]);

  const selectedFestival = useMemo(
    () => getIndianFestival(selectedDate),
    [selectedDate]
  );

  const shiftDate = (offsetDays) => {
    const [y, m, day] = selectedDate.split("-").map(Number);
    const d = new Date(y, m - 1, day + offsetDays);
    selectDateAndSyncMonth(toIsoDate(d));
  };

  const shiftMonth = (offsetMonths) => {
    setCalendarMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + offsetMonths, 1)
    );
  };

  const monthLabel = useMemo(
    () =>
      calendarMonth.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
    [calendarMonth]
  );

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ type: "empty", key: `empty-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toIsoDate(new Date(year, month, day));
      const count = Array.isArray(scheduleMap[iso]) ? scheduleMap[iso].length : 0;
      const festival = getIndianFestival(iso);
      cells.push({ type: "day", day, iso, count, festival, key: iso });
    }

    return cells;
  }, [calendarMonth, scheduleMap]);

  const formattedDateLabel = useMemo(() => {
    const [y, m, day] = selectedDate.split("-").map(Number);
    const d = new Date(y, m - 1, day);
    const isToday = selectedDate === getTodayIso();
    const label = d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    return isToday ? `Today • ${label}` : label;
  }, [selectedDate]);

  const completedBlocksCount = dayBlocks.filter((b) => b.completed).length;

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
      : "text-cyan-200 border-cyan-300/40 bg-cyan-400/15";
  };

  const cardClass = isDarkMode
    ? "bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
    : "bg-white/85 backdrop-blur-xl border border-black/10 text-zinc-900 shadow-lg";

  const todayIso = getTodayIso();

  return (
    <div
      className="max-w-6xl mx-auto pt-11 md:pt-0 pb-6 animate-fade-in"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Compact Calendar + Conditional Indian Festival Name */}
        <section className={`lg:col-span-5 p-4 sm:p-5 rounded-3xl ${cardClass} space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-[#eef0f6]">
              <CalendarIcon size={15} className="text-cyan-300" />
              <span>{monthLabel}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {selectedDate !== todayIso && (
                <button
                  type="button"
                  onClick={() => selectDateAndSyncMonth(todayIso)}
                  className="h-7 px-3 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.14] text-[11px] font-medium text-[#eef0f6] transition cursor-pointer"
                >
                  Today
                </button>
              )}
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                title="Previous Month"
                className="h-7 w-7 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#b9becf] hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                title="Next Month"
                className="h-7 w-7 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#b9becf] hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10.5px] font-medium text-[#b9becf]">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-0.5">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => {
              if (cell.type === "empty") {
                return <div key={cell.key} className="h-8" />;
              }

              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  title={cell.festival || undefined}
                  className={`relative h-8 rounded-xl border text-[11.5px] font-medium flex flex-col items-center justify-center transition cursor-pointer ${
                    isSelected
                      ? "bg-white text-[#2f2f33] border-white shadow-sm"
                      : isToday
                      ? "bg-cyan-400/15 border-cyan-300/50 text-cyan-200"
                      : "bg-white/[0.03] hover:bg-white/[0.1] border-white/[0.08] text-[#eef0f6]"
                  }`}
                >
                  <span className="leading-none">{cell.day}</span>
                  {(cell.count > 0 || cell.festival) && (
                    <span className="mt-0.5 flex items-center gap-0.5">
                      {cell.count > 0 && (
                        <span
                          className={`w-1 h-1 rounded-full ${
                            isSelected ? "bg-[#2f2f33]" : "bg-cyan-300"
                          }`}
                        />
                      )}
                      {cell.festival && (
                        <span
                          className={`w-1 h-1 rounded-full ${
                            isSelected ? "bg-amber-600" : "bg-amber-300"
                          }`}
                        />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Shown ONLY on days with an Indian festival */}
          {selectedFestival && (
            <div className="pt-2.5 border-t border-white/[0.12] flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#b9becf]">Festival</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-xs font-medium text-amber-200">
                <Sparkles size={12} />
                <span>{selectedFestival}</span>
              </span>
            </div>
          )}
        </section>

        {/* Right Column: Composer + Schedule Timeline in One Frame */}
        <section className="lg:col-span-7 space-y-4">
          <form
            onSubmit={handleAddBlock}
            className={`p-4 sm:p-5 rounded-3xl ${cardClass} space-y-3`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.12]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftDate(-1)}
                  title="Previous Day"
                  className="h-8 w-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#b9becf] hover:text-white flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="h-8 px-3.5 rounded-full bg-white/[0.08] border border-white/[0.16] text-xs font-medium text-[#eef0f6] inline-flex items-center">
                  {formattedDateLabel}
                </span>
                <button
                  type="button"
                  onClick={() => shiftDate(1)}
                  title="Next Day"
                  className="h-8 w-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#b9becf] hover:text-white flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              <span className="text-xs text-[#b9becf]">
                {completedBlocksCount}/{dayBlocks.length} done
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5 flex items-center gap-1.5">
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-xs font-medium text-[#eef0f6] focus:outline-none"
                />
                <span className="text-[11px] text-[#b9becf]">–</span>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-xs font-medium text-[#eef0f6] focus:outline-none"
                />
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Schedule a time block..."
                className="sm:col-span-5 h-10 px-4 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-xs sm:text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!title.trim()}
                className="sm:col-span-2 h-10 px-4 rounded-full bg-white hover:bg-white/85 disabled:opacity-40 text-xs font-medium text-[#2f2f33] flex items-center justify-center gap-1 transition cursor-pointer shrink-0 shadow-sm"
              >
                <Plus size={15} />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {BLOCK_CATEGORIES.map((cat) => {
                const active = category === cat.label;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setCategory(cat.label)}
                    className={`h-7 px-3 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                      active
                        ? "bg-white text-[#2f2f33] border-white"
                        : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.14] text-[#b9becf] hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </form>

          <div className={`p-4 sm:p-5 rounded-3xl ${cardClass} space-y-2.5 max-h-[340px] overflow-y-auto`}>
            {dayBlocks.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Sparkles size={24} className="mx-auto text-cyan-300/75" />
                <p className="text-xs sm:text-sm text-[#b9becf]">
                  No time blocks scheduled for this day. Add one above.
                </p>
              </div>
            ) : (
              dayBlocks.map((block) => (
                <div
                  key={block.id}
                  className={`group px-3.5 py-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                    block.completed
                      ? "bg-emerald-400/[0.08] border-emerald-300/35 opacity-80"
                      : "bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.12]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => handleToggleBlock(block.id)}
                      className="cursor-pointer shrink-0"
                    >
                      {block.completed ? (
                        <CheckCircle2 size={18} className="text-emerald-300" />
                      ) : (
                        <Circle
                          size={18}
                          className="text-[#b9becf] group-hover:text-white transition"
                        />
                      )}
                    </button>

                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/[0.14] text-[11px] font-medium text-[#eef0f6] shrink-0">
                      <Clock size={11} className="text-cyan-300" />
                      <span>
                        {block.startTime}–{block.endTime}
                      </span>
                    </div>

                    <p
                      className={`text-xs sm:text-sm font-medium truncate ${
                        block.completed
                          ? "line-through text-[#b9becf]"
                          : "text-[#eef0f6]"
                      }`}
                    >
                      {block.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {block.category && (
                      <span
                        className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-medium ${getCategoryStyle(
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
                      className="h-7 w-7 rounded-full text-[#b9becf] hover:text-rose-200 hover:bg-rose-500/15 flex items-center justify-center transition cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}