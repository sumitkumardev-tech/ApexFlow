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
    <div style={{ fontFamily: '"Onest", sans-serif' }}>
      {/* Floating Action Button (Bottom-Right) */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label={isOpen ? "Close Scratchpad" : "Open Quick Scratchpad"}
        title="Quick Scratchpad"
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 h-12 w-12 rounded-full border backdrop-blur-2xl shadow-[0_14px_38px_rgba(0,0,0,0.75)] flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 ${
          isOpen
            ? "bg-white border-white text-[#2f2f33]"
            : "bg-[#04050c]/88 hover:bg-white/[0.14] border-white/[0.16] text-[#eef0f6]"
        }`}
      >
        {isOpen ? <X size={19} /> : <StickyNote size={19} className="text-cyan-300" />}
      </button>

      {/* Expandable Glassmorphic Scratchpad Popover */}
      {isOpen && activeNote && (
        <div className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-6 z-40 sm:w-[370px] rounded-3xl bg-[#04050c]/92 backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_28px_80px_rgba(0,0,0,0.82)] overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/[0.12] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#eef0f6]">
              <Sparkles size={14} className="text-cyan-300" />
              <span>Quick Scratchpad</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleAddNote}
                title="New Note Tab"
                className="h-8 w-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#eef0f6] flex items-center justify-center transition cursor-pointer"
              >
                <Plus size={14} />
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!activeNote.content}
                title="Copy Note"
                className="h-8 w-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#eef0f6] disabled:opacity-35 flex items-center justify-center transition cursor-pointer"
              >
                {copied ? (
                  <Check size={14} className="text-emerald-300" />
                ) : (
                  <Copy size={14} />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleDeleteNote(activeNote.id)}
                title="Delete Note"
                className="h-8 w-8 rounded-full bg-white/[0.06] hover:bg-rose-500/20 border border-white/[0.14] hover:border-rose-400/40 text-[#b9becf] hover:text-rose-200 flex items-center justify-center transition cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Note Tabs Strip */}
          {safeNotes.length > 1 && (
            <div className="px-3 py-2 border-b border-white/[0.1] flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {safeNotes.map((n) => {
                const isSelected = n.id === activeNote.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setActiveNoteId(n.id)}
                    className={`h-7 px-3 rounded-full text-[11px] font-medium truncate max-w-[115px] border transition cursor-pointer shrink-0 ${
                      isSelected
                        ? "bg-white border-white text-[#2f2f33]"
                        : "bg-white/[0.06] border-white/[0.14] text-[#b9becf] hover:text-white"
                    }`}
                  >
                    {n.title || "Untitled"}
                  </button>
                );
              })}
            </div>
          )}

          {/* Note Title & Textarea */}
          <div className="p-3.5 space-y-2.5">
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => handleUpdateTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full h-9 px-3.5 rounded-full bg-white/[0.06] border border-white/[0.14] focus:border-white/40 text-xs font-medium text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
            />

            <textarea
              rows={7}
              value={activeNote.content}
              onChange={(e) => handleUpdateContent(e.target.value)}
              placeholder="Jot down quick ideas, commands, links, or reminders..."
              className="w-full p-3.5 rounded-2xl bg-white/[0.05] border border-white/[0.14] focus:border-white/40 text-xs text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none resize-none leading-relaxed select-text"
            />

            <div className="flex items-center justify-between px-1 text-[11px] text-[#b9becf] tabular-nums">
              <span>Auto-saved locally</span>
              <span>{charCount} chars</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}