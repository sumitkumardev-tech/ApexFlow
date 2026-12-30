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
      style={{ fontFamily: '"Onest", sans-serif' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04050c]/80 backdrop-blur-xl px-4 py-6 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl bg-white/[0.06] backdrop-blur-2xl text-[#eef0f6] border border-white/[0.16] p-6 md:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.68)] overflow-hidden max-h-[92vh] overflow-y-auto scrollbar-none"
      >
        {/* Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-56 h-56 rounded-full bg-indigo-500/[0.12] blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-56 h-56 rounded-full bg-cyan-500/[0.12] blur-[100px]" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-10 h-9 w-9 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.14] text-[#b9becf] hover:text-white flex items-center justify-center transition cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Modal Header */}
        <div className="relative z-10 flex items-center gap-3.5 mb-5 pr-10">
          <div className="w-11 h-11 rounded-full bg-white/[0.08] border border-white/[0.16] text-[#eef0f6] flex items-center justify-center shrink-0">
            <Settings size={18} />
          </div>
          <div>
            <h3
              id="settings-modal-title"
              className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-[#eef0f6]"
            >
              Preferences &amp; System
            </h3>
            <p className="text-xs text-[#b9becf] mt-0.5">
              Configure appearance, sound effects, and local backups
            </p>
          </div>
        </div>

        {/* Status Toast Banner */}
        {statusToast && (
          <div
            className={`relative z-10 px-4 py-3 rounded-2xl mb-4 text-xs font-medium flex items-center gap-2 border animate-fade-in ${
              statusToast.type === "success"
                ? "bg-emerald-400/15 text-emerald-200 border-emerald-300/40"
                : "bg-rose-500/15 text-rose-200 border-rose-400/35"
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
          <div className="p-4 sm:p-5 rounded-2xl bg-[#04050c]/55 border border-white/[0.12] space-y-4">
            <h4 className="font-medium text-[11px] uppercase tracking-[0.12em] text-[#b9becf] flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-cyan-300" />
              <span>Workspace Preferences</span>
            </h4>

            {/* Theme Mode Toggle */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-medium text-[#eef0f6]">Ambient Theme</div>
                <div className="text-[11px] text-[#b9becf]">
                  Switch between dark glass and light glass mode
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="h-9 px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[#eef0f6] transition cursor-pointer flex items-center gap-1.5 shrink-0 font-medium"
              >
                {isDarkMode ? (
                  <Moon size={14} className="text-cyan-300" />
                ) : (
                  <Sun size={14} className="text-amber-300" />
                )}
                <span>{isDarkMode ? "Dark" : "Light"}</span>
              </button>
            </div>

            {/* Audio Effects Toggle */}
            <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-white/[0.1]">
              <div>
                <div className="font-medium text-[#eef0f6]">Sound Effects</div>
                <div className="text-[11px] text-[#b9becf]">
                  Play chimes on Pomodoro sessions &amp; task completions
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`h-9 px-4 rounded-full transition cursor-pointer flex items-center gap-1.5 border shrink-0 font-medium ${
                  soundEnabled
                    ? "bg-emerald-400/15 border-emerald-300/40 text-emerald-200"
                    : "bg-white/[0.06] border-white/[0.14] text-[#b9becf] hover:text-white"
                }`}
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span>{soundEnabled ? "Enabled" : "Muted"}</span>
              </button>
            </div>
          </div>

          {/* JSON Backup & Sync Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#04050c]/55 border border-white/[0.12] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="font-medium text-[11px] uppercase tracking-[0.12em] text-[#b9becf] flex items-center gap-1.5">
                <FileJson size={14} className="text-fuchsia-300" />
                <span>Data Backup &amp; Restore</span>
              </h4>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#b9becf] bg-white/[0.06] px-2.5 py-0.5 rounded-full border border-white/[0.12] tabular-nums">
                <HardDrive size={11} className="text-cyan-300" />
                {todos.length}T • {goals.length}G • {habits.length}H •{" "}
                {notes.length}N
              </span>
            </div>

            <p className="text-[11.5px] text-[#b9becf] leading-relaxed">
              Export your complete ApexFlow state to a portable JSON file or
              restore from a previous snapshot.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleExport}
                className="h-10 px-4 rounded-full bg-white hover:bg-white/85 text-[#2f2f33] font-medium transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer text-xs"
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
                  className="h-10 w-full px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[#eef0f6] font-medium transition flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                >
                  <Upload size={14} />
                  <span>Import Snapshot</span>
                </button>
              </div>
            </div>
          </div>

          {/* Factory Reset Danger Zone */}
          <div className="p-4 rounded-2xl bg-rose-500/[0.08] border border-rose-400/25 flex items-center justify-between gap-3">
            <div>
              <div className="font-medium text-rose-200 text-xs">
                Factory Reset Workspace
              </div>
              <div className="text-[11px] text-[#b9becf]">
                {confirmReset
                  ? "This will permanently clear all saved tasks, notes & habits."
                  : "Wipe local storage and restore initial defaults"}
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetAction}
              className={`h-9 px-4 rounded-full font-medium text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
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