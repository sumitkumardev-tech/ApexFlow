import React, { useMemo, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Search,
  Flag,
  Tag,
  Sparkles,
} from "lucide-react";

const PRIORITIES = [
  { id: "High", label: "High", badge: "text-rose-300 border-rose-400/40 bg-rose-500/15" },
  { id: "Medium", label: "Medium", badge: "text-amber-300 border-amber-400/40 bg-amber-500/15" },
  { id: "Low", label: "Low", badge: "text-cyan-300 border-cyan-400/40 bg-cyan-500/15" },
];

const CATEGORIES = ["Work", "Coding", "Study", "Personal"];

export default function TodoView() {
  const { todos = [], setTodos, isDarkMode } = useDashboard();

  const [taskInput, setTaskInput] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Coding");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'active' | 'completed'

  const safeTodos = Array.isArray(todos) ? todos : [];
  const totalCount = safeTodos.length;
  const completedCount = safeTodos.filter((t) => t.completed).length;

  const handleAddTask = (e) => {
    e.preventDefault();
    const cleanText = taskInput.trim();
    if (!cleanText) return;

    const newTask = {
      id: Date.now(),
      text: cleanText,
      priority,
      category,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTodos((prev) => [newTask, ...(Array.isArray(prev) ? prev : [])]);
    setTaskInput("");
  };

  const handleToggleTask = (id) => {
    setTodos((prev) =>
      (Array.isArray(prev) ? prev : []).map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const handleDeleteTask = (id) => {
    setTodos((prev) =>
      (Array.isArray(prev) ? prev : []).filter((t) => t.id !== id)
    );
  };

  const handleClearCompleted = () => {
    setTodos((prev) =>
      (Array.isArray(prev) ? prev : []).filter((t) => !t.completed)
    );
  };

  const filteredTodos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return safeTodos.filter((t) => {
      if (statusFilter === "active" && t.completed) return false;
      if (statusFilter === "completed" && !t.completed) return false;
      if (q && !(t.text || "").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [safeTodos, searchQuery, statusFilter]);

  const getPriorityBadge = (prio) => {
    const found = PRIORITIES.find((p) => p.id === prio);
    return found
      ? found.badge
      : "text-cyan-300 border-cyan-400/40 bg-cyan-500/15";
  };

  const cardClass = isDarkMode
    ? "bg-[#0B0C12]/88 glass-ui border border-white/15 text-white shadow-2xl"
    : "bg-white/85 glass-ui-light border border-black/10 text-zinc-900 shadow-lg";

  return (
    <div className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in">
      {/* Add New Task Composer (Dashboard Header & XP Removed) */}
      <form
        onSubmit={handleAddTask}
        className={`relative p-4 sm:p-5 rounded-3xl ${cardClass} overflow-hidden space-y-3.5`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/12 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!taskInput.trim()}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 disabled:opacity-40 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-lg"
          >
            <Plus size={16} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Priority & Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRIORITIES.map((p) => {
              const active = priority === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                    active
                      ? p.badge
                      : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-indigo-500/20 border-indigo-400/50 text-indigo-200"
                      : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </form>

      {/* Search, Filter Tabs & Tasks Feed */}
      <div className={`p-5 rounded-3xl ${cardClass} space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Status Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: `All (${totalCount})` },
              {
                id: "active",
                label: `Pending (${totalCount - completedCount})`,
              },
              { id: "completed", label: `Completed (${completedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                    : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}

            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleClearCompleted}
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[11px] font-semibold text-zinc-400 hover:text-rose-300 transition cursor-pointer"
              >
                Clear Done
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative sm:w-56">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-cyan-400/45 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Tasks List */}
        {filteredTodos.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Sparkles size={24} className="mx-auto text-cyan-400/65" />
            <p className="text-xs text-zinc-400">
              No tasks found here. Add a new task above to get moving.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTodos.map((task) => (
              <div
                key={task.id}
                className={`group p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  task.completed
                    ? "bg-emerald-500/[0.06] border-emerald-400/25 opacity-75"
                    : "bg-white/[0.03] hover:bg-white/[0.06] border-white/10"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleTask(task.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                >
                  {task.completed ? (
                    <CheckCircle2
                      size={20}
                      className="text-emerald-400 shrink-0"
                    />
                  ) : (
                    <Circle
                      size={20}
                      className="text-zinc-500 group-hover:text-cyan-300 shrink-0 transition"
                    />
                  )}

                  <span
                    className={`text-xs sm:text-sm font-semibold truncate ${
                      task.completed
                        ? "line-through text-zinc-400"
                        : "text-zinc-100"
                    }`}
                  >
                    {task.text}
                  </span>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  {task.priority && (
                    <span
                      className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-semibold ${getPriorityBadge(
                        task.priority
                      )}`}
                    >
                      <Flag size={9} />
                      <span>{task.priority}</span>
                    </span>
                  )}

                  {task.category && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-mono text-cyan-300">
                      <Tag size={9} />
                      <span>{task.category}</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    title="Delete task"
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