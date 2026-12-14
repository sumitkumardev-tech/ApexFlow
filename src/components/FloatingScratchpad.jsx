import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import { playNotificationSound } from "../utils/audio";
import {
  StickyNote,
  X,
  Plus,
  Trash2,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";

const DEFAULT_NOTES = [
  {
    id: 1,
    title: "Quick Note",
    content: "",
    updatedAt: new Date().toISOString(),
  },
];

function loadInitialNotes() {
  try {
    const raw = localStorage.getItem("dash_scratchpad_notes");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    // Migrate legacy single-string scratchpad if present
    const legacy = localStorage.getItem("dash_scratchpad");
    if (legacy && typeof legacy === "string") {
      return [
        {
          id: 1,
          title: "Quick Note",
          content: legacy,
          updatedAt: new Date().toISOString(),
        },
      ];
    }
  } catch {
    // Fallback to default note
  }
  return DEFAULT_NOTES;
}

export default function FloatingScratchpad() {
  const { soundEnabled } = useDashboard();
  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState(loadInitialNotes);
  const [activeNoteId, setActiveNoteId] = useState(() => {
    const initial = loadInitialNotes();
    return initial[0]?.id ?? 1;
  });
  const [copied, setCopied] = useState(false);

  const safeNotes =
    Array.isArray(notes) && notes.length > 0 ? notes : DEFAULT_NOTES;

  const activeNote =
    safeNotes.find((n) => n.id === activeNoteId) || safeNotes[0];

  useEffect(() => {
    try {
      localStorage.setItem("dash_scratchpad_notes", JSON.stringify(safeNotes));
    } catch {
      // Ignore storage quota issues
    }
  }, [safeNotes]);

  const handleToggleOpen = () => {
    if (soundEnabled) playNotificationSound("check");
    setIsOpen((prev) => !prev);
  };

  const handleUpdateContent = (value) => {
    if (!activeNote) return;
    setNotes((prev) => {
      const list =
        Array.isArray(prev) && prev.length > 0 ? prev : DEFAULT_NOTES;
      return list.map((n) =>
        n.id === activeNote.id
          ? { ...n, content: value, updatedAt: new Date().toISOString() }
          : n
      );
    });
  };

  const handleUpdateTitle = (value) => {
    if (!activeNote) return;
    setNotes((prev) => {
      const list =
        Array.isArray(prev) && prev.length > 0 ? prev : DEFAULT_NOTES;
      return list.map((n) =>
        n.id === activeNote.id ? { ...n, title: value } : n
      );
    });
  };

  const handleAddNote = () => {
    const nextNum = safeNotes.length + 1;
    const newNote = {
      id: Date.now(),
      title: `Note #${nextNum}`,
      content: "",
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return [newNote, ...list];
    });
    setActiveNoteId(newNote.id);
    if (soundEnabled) playNotificationSound("start");
  };

  const handleDeleteNote = (id) => {
    setNotes((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      const remaining = list.filter((n) => n.id !== id);
      if (remaining.length === 0) {
        const fresh = {
          id: Date.now(),
          title: "Quick Note",
          content: "",
          updatedAt: new Date().toISOString(),
        };
        setActiveNoteId(fresh.id);
        return [fresh];
      }
      if (id === activeNote?.id) {
        setActiveNoteId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleCopy = () => {
    if (!activeNote?.content) return;
    navigator.clipboard.writeText(activeNote.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const charCount = activeNote?.content?.length || 0;

  return (
    <>
      {/* Floating Action Button (Bottom-Right) */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label={isOpen ? "Close Scratchpad" : "Open Quick Scratchpad"}
        title="Quick Scratchpad"
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 p-3.5 rounded-2xl border backdrop-blur-2xl shadow-[0_14px_38px_rgba(0,0,0,0.85)] transition-all duration-200 cursor-pointer active:scale-95 ${
          isOpen
            ? "bg-cyan-500/25 border-cyan-400/55 text-cyan-200"
            : "bg-[#0B0C12]/90 hover:bg-[#0B0C12] border-white/15 hover:border-cyan-400/45 text-cyan-300"
        }`}
      >
        {isOpen ? <X size={20} /> : <StickyNote size={20} />}
      </button>

      {/* Expandable Glassmorphic Scratchpad Popover */}
      {isOpen && activeNote && (
        <div className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-6 z-40 sm:w-[370px] rounded-3xl bg-[#0B0C12]/95 backdrop-blur-2xl border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.92)] overflow-hidden animate-fade-in">
          {/* Top Gradient Accent Hairline */}
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500" />

          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <Sparkles size={14} />
              <span>Quick Scratchpad</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleAddNote}
                title="New Note Tab"
                className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-cyan-500/20 border border-white/10 text-zinc-300 hover:text-cyan-200 transition cursor-pointer"
              >
                <Plus size={14} />
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!activeNote.content}
                title="Copy Note"
                className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-zinc-300 hover:text-white disabled:opacity-35 transition cursor-pointer"
              >
                {copied ? (
                  <Check size={14} className="text-emerald-400" />
                ) : (
                  <Copy size={14} />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleDeleteNote(activeNote.id)}
                title="Delete Note"
                className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 border border-white/10 text-zinc-400 hover:text-rose-300 transition cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Note Tabs Strip */}
          {safeNotes.length > 1 && (
            <div className="px-3 py-2 border-b border-white/[0.07] flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {safeNotes.map((n) => {
                const isSelected = n.id === activeNote.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setActiveNoteId(n.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold truncate max-w-[110px] border transition cursor-pointer shrink-0 ${
                      isSelected
                        ? "bg-cyan-500/20 border-cyan-400/45 text-cyan-200"
                        : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {n.title || "Untitled"}
                  </button>
                );
              })}
            </div>
          )}

          {/* Note Title & Textarea */}
          <div className="p-3.5 space-y-2">
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => handleUpdateTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-cyan-400/50 text-xs font-bold text-white placeholder-zinc-500 focus:outline-none"
            />

            <textarea
              rows={7}
              value={activeNote.content}
              onChange={(e) => handleUpdateContent(e.target.value)}
              placeholder="Jot down quick ideas, commands, links, or reminders..."
              className="w-full p-3 rounded-2xl bg-white/[0.03] border border-white/10 focus:border-cyan-400/50 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none leading-relaxed select-text"
            />

            <div className="flex items-center justify-between px-1 text-[10px] font-mono text-zinc-500">
              <span>Auto-saved locally</span>
              <span>{charCount} chars</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}