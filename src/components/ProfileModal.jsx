import React, { useEffect, useRef, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import {
  X,
  User,
  Sparkles,
  Award,
  CheckCircle2,
  Target,
  Camera,
  Upload,
  Check,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

const RANK_TIERS = [
  { min: 0, max: 25, title: "Novice Achiever 🌱", color: "from-emerald-400 to-teal-400" },
  { min: 25, max: 50, title: "Productive Builder 🚀", color: "from-cyan-400 to-indigo-400" },
  { min: 50, max: 100, title: "Focus Master ⚡", color: "from-indigo-400 to-fuchsia-400" },
  { min: 100, max: Infinity, title: "Elite Strategist 🏆", color: "from-amber-400 to-fuchsia-500" },
];

export default function ProfileModal({ isOpen, onClose }) {
  const {
    userName,
    setUserName,
    userBio,
    setUserBio,
    userAvatar,
    setUserAvatar,
    totalPoints = 0,
    completedTodos = 0,
    completedGoals = 0,
    todos = [],
    goals = [],
  } = useDashboard();

  const [nameInput, setNameInput] = useState(userName || "Sumit");
  const [bioInput, setBioInput] = useState(userBio || "");
  const [avatarInput, setAvatarInput] = useState(userAvatar || "");
  const [avatarError, setAvatarError] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const fileInputRef = useRef(null);

  // Sync latest context values & attach Escape / scroll-lock when opened
  useEffect(() => {
    if (!isOpen) return;

    setNameInput(userName || "Sumit");
    setBioInput(userBio || "");
    setAvatarInput(userAvatar || "");
    setAvatarError(false);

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
  }, [isOpen, userName, userBio, userAvatar, onClose]);

  if (!isOpen) return null;

  const currentRank =
    RANK_TIERS.find((r) => totalPoints >= r.min && totalPoints < r.max) ||
    RANK_TIERS[RANK_TIERS.length - 1];

  const rankProgress =
    currentRank.max === Infinity
      ? 100
      : Math.min(
          100,
          Math.round(
            ((totalPoints - currentRank.min) / (currentRank.max - currentRank.min)) *
              100
          )
        );

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Keep LocalStorage lightweight (< 1.5MB)
    if (file.size > 1.5 * 1024 * 1024) {
      alert("Please select an image smaller than 1.5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarInput(reader.result);
        setAvatarError(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (nameInput.trim() && typeof setUserName === "function") {
      setUserName(nameInput.trim());
    }
    if (typeof setUserBio === "function") {
      setUserBio(bioInput.trim());
    }
    if (typeof setUserAvatar === "function") {
      setUserAvatar(avatarError ? "" : avatarInput.trim());
    }

    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 550);
  };

  const showImage = avatarInput.trim() && !avatarError;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md px-4 py-6 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl bg-[#0B0C12]/92 glass-ui text-white border border-white/15 p-6 md:p-8 shadow-[0_25px_75px_-15px_rgba(0,0,0,0.9)] overflow-hidden max-h-[92vh] overflow-y-auto"
      >
        {/* Top Gradient Accent Hairline */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

        {/* Ambient Glows */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-48 h-48 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-fuchsia-500/15 blur-3xl" />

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
          <div className="p-2.5 rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
            <User size={18} />
          </div>
          <div>
            <h3
              id="profile-modal-title"
              className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white to-zinc-300 bg-clip-text text-transparent"
            >
              Profile &amp; Identity
            </h3>
            <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
              <Sparkles size={12} className="text-cyan-400" />
              <span>Customize your avatar, tagline &amp; focus rank</span>
            </p>
          </div>
        </div>

        {/* Live Identity Preview Card */}
        <div className="relative z-10 p-4 rounded-2xl bg-white/[0.03] border border-white/10 mb-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 p-[2px] shadow-[0_0_24px_rgba(34,211,238,0.28)]">
                {showImage ? (
                  <img
                    src={avatarInput}
                    alt="Avatar preview"
                    className="w-full h-full rounded-[14px] object-cover bg-[#0B0C12]"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <div className="w-full h-full rounded-[14px] bg-[#0B0C12] flex items-center justify-center font-black text-2xl bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent uppercase">
                    {nameInput.trim() ? nameInput.trim().charAt(0) : "S"}
                  </div>
                )}
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 bg-emerald-400 w-3.5 h-3.5 rounded-full border-2 border-[#0B0C12]"
                title="Active"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="font-extrabold text-base text-white truncate">
                  {nameInput.trim() || "Sumit"}
                </h4>
                <ShieldCheck size={16} className="text-cyan-400 shrink-0" />
              </div>
              <p className="text-xs font-semibold text-cyan-300 mt-0.5">
                {currentRank.title}
              </p>
              <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                {bioInput.trim() || "Focus Master & Builder"}
              </p>
            </div>
          </div>

          {/* Rank Progress Bar */}
          <div className="mt-3.5 pt-3 border-t border-white/[0.08]">
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 mb-1.5">
              <span>Rank Progress</span>
              <span className="text-cyan-300 font-semibold">
                {currentRank.max === Infinity
                  ? `${totalPoints} XP (Max Tier)`
                  : `${totalPoints} / ${currentRank.max} XP`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${currentRank.color} transition-all duration-500`}
                style={{ width: `${rankProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Performance Telemetry Grid */}
        <div className="relative z-10 grid grid-cols-3 gap-2.5 mb-5 text-center">
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-center gap-1 text-[10px] text-amber-400 font-semibold mb-0.5">
              <Award size={12} /> Total XP
            </div>
            <div className="text-sm sm:text-base font-black font-mono text-white">
              {totalPoints}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-center gap-1 text-[10px] text-emerald-400 font-semibold mb-0.5">
              <CheckCircle2 size={12} /> Tasks
            </div>
            <div className="text-sm sm:text-base font-black font-mono text-white">
              {completedTodos}/{todos.length}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-center gap-1 text-[10px] text-fuchsia-400 font-semibold mb-0.5">
              <Target size={12} /> Goals
            </div>
            <div className="text-sm sm:text-base font-black font-mono text-white">
              {completedGoals}/{goals.length}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="relative z-10 space-y-3.5 text-xs">
          <div>
            <label className="text-zinc-300 font-semibold mb-1.5 block">
              Display Name
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/50 focus:border-cyan-400 text-white placeholder-zinc-500 focus:outline-none transition-colors text-xs"
              required
            />
          </div>

          <div>
            <label className="text-zinc-300 font-semibold mb-1.5 block">
              Tagline / Role
            </label>
            <input
              type="text"
              value={bioInput}
              onChange={(e) => setBioInput(e.target.value)}
              placeholder="e.g., Full Stack Developer & Security Enthusiast"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/50 focus:border-cyan-400 text-white placeholder-zinc-500 focus:outline-none transition-colors text-xs"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-zinc-300 font-semibold flex items-center gap-1.5">
                <Camera size={13} className="text-cyan-400" />
                <span>Avatar Image (URL or Upload)</span>
              </label>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-[10px] font-semibold text-cyan-300 transition cursor-pointer"
              >
                <Upload size={11} />
                <span>Upload File</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            <input
              type="text"
              value={avatarInput}
              onChange={(e) => {
                setAvatarInput(e.target.value);
                setAvatarError(false);
              }}
              placeholder="Paste image URL or click Upload File..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/50 focus:border-cyan-400 text-white placeholder-zinc-500 focus:outline-none transition-colors text-xs"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 mt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setNameInput("Sumit");
                setBioInput("Full Stack Developer & Builder");
                setAvatarInput("");
                setAvatarError(false);
              }}
              className="flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-white transition cursor-pointer"
            >
              <RotateCcw size={12} /> Reset Default
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white text-xs font-bold shadow-lg shadow-indigo-500/25 transition flex items-center gap-1.5 cursor-pointer"
              >
                {savedToast ? (
                  <>
                    <Check size={14} /> Saved!
                  </>
                ) : (
                  "Save Profile"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}