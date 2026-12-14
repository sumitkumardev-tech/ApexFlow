import React, { useEffect, useRef, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  X,
  Settings,
  Download,
  Upload,
  RotateCcw,
  Check,
  AlertTriangle,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  ShieldCheck,
  FileJson,
  HardDrive,
} from "lucide-react";

export default function SettingsModal({ isOpen, onClose }) {
  const {
    isDarkMode,
    setIsDarkMode,
    soundEnabled,
    setSoundEnabled,
    exportBackupData,
    importBackupData,
    resetAllData,
    todos = [],
    goals = [],
    habits = [],
    notes = [],
  } = useDashboard();

  const [statusToast, setStatusToast] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    setConfirmReset(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showToast = (type, msg, duration = 3000) => {
    setStatusToast({ type, msg });
    setTimeout(() => setStatusToast(null), duration);
  };

  const handleExport = () => {
    if (typeof exportBackupData === "function") {
      exportBackupData();
      showToast("success", "JSON backup exported successfully!");
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await importBackupData(file);
      showToast("success", res?.message || "Workspace data restored!");
    } catch (err) {
      showToast("error", err?.message || "Invalid backup JSON file.", 4000);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleResetAction = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }

    if (typeof resetAllData === "function") {
      resetAllData();
      setConfirmReset(false);
      showToast("success", "Workspace reset to factory defaults!", 1200);
      setTimeout(() => onClose(), 900);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md px-4 py-6 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl bg-[#0B0C12]/92 glass-ui text-white border border-white/15 p-6 md:p-8 shadow-[0_25px_75px_-15px_rgba(0,0,0,0.9)] overflow-hidden max-h-[92vh] overflow-y-auto scrollbar-none"
      >
        {/* Top Gradient Accent Hairline */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

        {/* Ambient Glows */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-48 h-48 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-cyan-500/15 blur-3xl" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-10 p-2 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/25 text-zinc-400 hover:text-white transition cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Modal Header */}
        <div className="relative z-10 flex items-center gap-3 mb-5 pr-8">
          <div className="p-2.5 rounded-2xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">
            <Settings size={18} />
          </div>
          <div>
            <h3
              id="settings-modal-title"
              className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white to-zinc-300 bg-clip-text text-transparent"
            >
              Preferences &amp; System
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Configure appearance, sound effects, and local backups
            </p>
          </div>
        </div>

        {/* Status Toast Banner */}
        {statusToast && (
          <div
            className={`relative z-10 p-3 rounded-2xl mb-4 text-xs font-semibold flex items-center gap-2 border animate-fade-in ${
              statusToast.type === "success"
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : "bg-rose-500/15 text-rose-300 border-rose-400/35"
            }`}
          >
            {statusToast.type === "success" ? (
              <Check size={15} className="shrink-0" />
            ) : (
              <AlertTriangle size={15} className="shrink-0" />
            )}
            <span>{statusToast.msg}</span>
          </div>
        )}

        <div className="relative z-10 space-y-4 text-xs">
          {/* General Preferences Card */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3.5">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <ShieldCheck size={14} />
              <span>Workspace Preferences</span>
            </h4>

            {/* Theme Mode Toggle */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-white">Ambient Theme</div>
                <div className="text-[11px] text-zinc-400">
                  Switch between dark cyber and light glass mode
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/12 hover:border-cyan-400/40 transition cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                {isDarkMode ? (
                  <Moon size={14} className="text-cyan-400" />
                ) : (
                  <Sun size={14} className="text-amber-400" />
                )}
                <span className="font-semibold">
                  {isDarkMode ? "Dark" : "Light"}
                </span>
              </button>
            </div>

            {/* Audio Effects Toggle */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
              <div>
                <div className="font-semibold text-white">Sound Effects</div>
                <div className="text-[11px] text-zinc-400">
                  Play chimes on Pomodoro sessions &amp; task completions
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 border shrink-0 ${
                  soundEnabled
                    ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                    : "bg-white/[0.05] border-white/12 text-zinc-400 hover:text-white"
                }`}
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span className="font-semibold">
                  {soundEnabled ? "Enabled" : "Muted"}
                </span>
              </button>
            </div>
          </div>

          {/* JSON Backup & Sync Card */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="font-bold text-[11px] uppercase tracking-wider text-fuchsia-300 flex items-center gap-1.5">
                <FileJson size={14} />
                <span>Data Backup &amp; Restore</span>
              </h4>
              <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400 font-mono bg-black/30 px-2 py-0.5 rounded-lg border border-white/5">
                <HardDrive size={10} className="text-cyan-400" />
                {todos.length}T • {goals.length}G • {habits.length}H •{" "}
                {notes.length}N
              </span>
            </div>

            <p className="text-[11px] text-zinc-300 leading-relaxed">
              Export your complete ApexFlow state to a portable JSON file or
              restore from a previous snapshot.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleExport}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/20 cursor-pointer text-xs"
              >
                <Download size={14} />
                <span>Export Backup (.json)</span>
              </button>

              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json,application/json"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 hover:border-white/25 text-white font-bold transition flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                >
                  <Upload size={14} />
                  <span>Import Snapshot</span>
                </button>
              </div>
            </div>
          </div>

          {/* Factory Reset Danger Zone */}
          <div className="p-4 rounded-2xl bg-rose-500/[0.08] border border-rose-500/25 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-rose-300 text-xs">
                Factory Reset Workspace
              </div>
              <div className="text-[11px] text-zinc-400">
                {confirmReset
                  ? "This will permanently clear all saved tasks, notes & habits."
                  : "Wipe local storage and restore initial defaults"}
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetAction}
              className={`px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                confirmReset
                  ? "bg-rose-500 text-white shadow-lg shadow-rose-500/35 animate-pulse"
                  : "bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200"
              }`}
            >
              <RotateCcw size={13} />
              <span>{confirmReset ? "Confirm Reset" : "Reset"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}