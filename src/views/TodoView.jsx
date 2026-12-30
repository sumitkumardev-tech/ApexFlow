import React, { useEffect, useMemo, useState } from "react";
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
  { id: "High", label: "High", badge: "text-rose-200 border-rose-300/40 bg-rose-400/15" },
  { id: "Medium", label: "Medium", badge: "text-amber-200 border-amber-300/40 bg-amber-400/15" },
  { id: "Low", label: "Low", badge: "text-cyan-200 border-cyan-300/40 bg-cyan-400/15" },
];

const CATEGORIES = ["Work", "Coding", "Study", "Personal"];

export default function TodoView() {
  const { todos = [], setTodos, isDarkMode = true } = useDashboard();

  const [taskInput, setTaskInput] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Coding");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'active' | 'completed'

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
      : "text-cyan-200 border-cyan-300/40 bg-cyan-400/15";
  };

  const cardClass = isDarkMode
    ? "bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
    : "bg-white/85 backdrop-blur-xl border border-black/10 text-zinc-900 shadow-lg";

  return (
    <div
      className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      {/* Add New Task Composer */}
      <form
        onSubmit={handleAddTask}
        className={`relative p-4 sm:p-6 rounded-3xl ${cardClass} overflow-hidden space-y-3.5`}
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 h-12 px-5 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-xs sm:text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!taskInput.trim()}
            className="h-12 px-6 rounded-full bg-white hover:bg-white/85 disabled:opacity-40 text-xs sm:text-sm font-medium text-[#2f2f33] flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-sm"
          >
            <Plus size={16} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Priority & Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRIORITIES.map((p) => {
              const active = priority === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`h-8 px-3.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? "bg-white text-[#2f2f33] border-white"
                      : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.14] text-[#b9becf] hover:text-white"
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
        </div>
      </form>

      {/* Search, Filter Tabs & Tasks Feed */}
      <div className={`p-5 sm:p-6 rounded-3xl ${cardClass} space-y-4`}>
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
                className={`h-9 px-4 rounded-full text-xs font-medium border transition cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-white text-[#2f2f33] border-white"
                    : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.14] text-[#b9becf] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}

            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleClearCompleted}
                className="h-9 px-4 rounded-full bg-white/[0.06] hover:bg-rose-500/15 border border-white/[0.14] hover:border-rose-400/35 text-xs font-medium text-[#b9becf] hover:text-rose-200 transition cursor-pointer"
              >
                Clear Done
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative sm:w-56">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b9becf]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full h-9 pl-9 pr-4 rounded-full bg-[#04050c]/60 border border-white/[0.16] focus:border-white/45 text-xs text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Tasks List */}
        {filteredTodos.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Sparkles size={24} className="mx-auto text-cyan-300/75" />
            <p className="text-sm text-[#b9becf]">
              No tasks found here. Add a new task above to get moving.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTodos.map((task) => (
              <div
                key={task.id}
                className={`group p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  task.completed
                    ? "bg-emerald-400/[0.08] border-emerald-300/35 opacity-80"
                    : "bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.12]"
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
                      className="text-emerald-300 shrink-0"
                    />
                  ) : (
                    <Circle
                      size={20}
                      className="text-[#b9becf] group-hover:text-white shrink-0 transition"
                    />
                  )}

                  <span
                    className={`text-sm font-medium truncate ${
                      task.completed
                        ? "line-through text-[#b9becf]"
                        : "text-[#eef0f6]"
                    }`}
                  >
                    {task.text}
                  </span>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  {task.priority && (
                    <span
                      className={`hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-medium ${getPriorityBadge(
                        task.priority
                      )}`}
                    >
                      <Flag size={10} />
                      <span>{task.priority}</span>
                    </span>
                  )}

                  {task.category && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.08] border border-white/[0.14] text-[11px] font-medium text-[#b9becf]">
                      <Tag size={10} />
                      <span>{task.category}</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    title="Delete task"
                    className="h-8 w-8 rounded-full text-[#b9becf] hover:text-rose-200 hover:bg-rose-500/15 flex items-center justify-center transition cursor-pointer"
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