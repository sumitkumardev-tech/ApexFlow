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
  { min: 0, max: 25, title: "Novice Achiever", color: "from-emerald-300 to-teal-300" },
  { min: 25, max: 50, title: "Productive Builder", color: "from-cyan-300 to-indigo-300" },
  { min: 50, max: 100, title: "Focus Master", color: "from-indigo-300 to-fuchsia-300" },
  { min: 100, max: Infinity, title: "Elite Strategist", color: "from-amber-300 to-fuchsia-400" },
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
      style={{ fontFamily: '"Onest", sans-serif' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04050c]/80 backdrop-blur-xl px-4 py-6 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl bg-white/[0.06] backdrop-blur-2xl text-[#eef0f6] border border-white/[0.16] p-6 md:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.68)] overflow-hidden max-h-[92vh] overflow-y-auto scrollbar-none"
      >
        {/* Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-56 h-56 rounded-full bg-cyan-500/[0.12] blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-56 h-56 rounded-full bg-fuchsia-500/[0.12] blur-[100px]" />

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
            <User size={18} />
          </div>
          <div>
            <h3
              id="profile-modal-title"
              className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-[#eef0f6]"
            >
              Profile &amp; Identity
            </h3>
            <p className="text-xs text-[#b9becf] flex items-center gap-1 mt-0.5">
              <Sparkles size={12} className="text-cyan-300" />
              <span>Customize your avatar, tagline &amp; focus rank</span>
            </p>
          </div>
        </div>

        {/* Live Identity Preview Card */}
        <div className="relative z-10 p-4 rounded-2xl bg-[#04050c]/55 border border-white/[0.12] mb-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-full bg-white/15 p-[2px]">
                {showImage ? (
                  <img
                    src={avatarInput}
                    alt="Avatar preview"
                    className="w-full h-full rounded-full object-cover bg-[#04050c]"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-[#04050c] flex items-center justify-center font-medium text-2xl text-[#eef0f6] uppercase">
                    {nameInput.trim() ? nameInput.trim().charAt(0) : "S"}
                  </div>
                )}
              </div>
              <span
                className="absolute bottom-0.5 right-0.5 bg-emerald-300 w-3.5 h-3.5 rounded-full border-2 border-[#04050c]"
                title="Active"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="font-medium text-base text-[#eef0f6] truncate">
                  {nameInput.trim() || "Sumit"}
                </h4>
                <ShieldCheck size={16} className="text-cyan-300 shrink-0" />
              </div>
              <p className="text-xs font-medium text-cyan-200 mt-0.5">
                {currentRank.title}
              </p>
              <p className="text-xs text-[#b9becf] truncate mt-0.5">
                {bioInput.trim() || "Cyber Security & Full Stack Dev"}
              </p>
            </div>
          </div>

          {/* Rank Progress Bar */}
          <div className="mt-3.5 pt-3 border-t border-white/[0.1]">
            <div className="flex items-center justify-between text-[11px] text-[#b9becf] mb-1.5 tabular-nums">
              <span>Rank Progress</span>
              <span className="text-[#eef0f6] font-medium">
                {currentRank.max === Infinity
                  ? `${totalPoints} XP (Max Tier)`
                  : `${totalPoints} / ${currentRank.max} XP`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/[0.1] overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${currentRank.color} transition-all duration-500`}
                style={{ width: `${rankProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Performance Telemetry Grid */}
        <div className="relative z-10 grid grid-cols-3 gap-2.5 mb-5 text-center">
          <div className="p-3 rounded-2xl bg-[#04050c]/55 border border-white/[0.12]">
            <div className="flex items-center justify-center gap-1 text-[11px] text-amber-300 font-medium mb-0.5">
              <Award size={12} /> Total XP
            </div>
            <div className="text-sm sm:text-base font-medium text-[#eef0f6] tabular-nums">
              {totalPoints}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#04050c]/55 border border-white/[0.12]">
            <div className="flex items-center justify-center gap-1 text-[11px] text-emerald-300 font-medium mb-0.5">
              <CheckCircle2 size={12} /> Tasks
            </div>
            <div className="text-sm sm:text-base font-medium text-[#eef0f6] tabular-nums">
              {completedTodos}/{todos.length}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#04050c]/55 border border-white/[0.12]">
            <div className="flex items-center justify-center gap-1 text-[11px] text-fuchsia-300 font-medium mb-0.5">
              <Target size={12} /> Goals
            </div>
            <div className="text-sm sm:text-base font-medium text-[#eef0f6] tabular-nums">
              {completedGoals}/{goals.length}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="relative z-10 space-y-3.5 text-xs">
          <div>
            <label className="text-[#b9becf] font-medium mb-1.5 block">
              Display Name
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name..."
              className="w-full h-11 px-4 rounded-full bg-[#04050c]/65 border border-white/[0.16] hover:border-white/30 focus:border-white/45 text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none transition-colors text-xs sm:text-sm"
              required
            />
          </div>

          <div>
            <label className="text-[#b9becf] font-medium mb-1.5 block">
              Tagline / Role
            </label>
            <input
              type="text"
              value={bioInput}
              onChange={(e) => setBioInput(e.target.value)}
              placeholder="e.g., Cyber Security & Full Stack Dev"
              className="w-full h-11 px-4 rounded-full bg-[#04050c]/65 border border-white/[0.16] hover:border-white/30 focus:border-white/45 text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none transition-colors text-xs sm:text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[#b9becf] font-medium flex items-center gap-1.5">
                <Camera size={13} className="text-cyan-300" />
                <span>Avatar Image (URL or Upload)</span>
              </label>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 h-7 px-3 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[11px] font-medium text-[#eef0f6] transition cursor-pointer"
              >
                <Upload size={11} className="text-cyan-300" />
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
              className="w-full h-11 px-4 rounded-full bg-[#04050c]/65 border border-white/[0.16] hover:border-white/30 focus:border-white/45 text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none transition-colors text-xs sm:text-sm"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 mt-2 border-t border-white/[0.12]">
            <button
              type="button"
              onClick={() => {
                setNameInput("Sumit");
                setBioInput("Cyber Security & Full Stack Dev");
                setAvatarInput("");
                setAvatarError(false);
              }}
              className="h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs text-[#b9becf] hover:text-white hover:bg-white/[0.08] transition cursor-pointer"
            >
              <RotateCcw size={12} /> Reset Default
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-xs font-medium text-[#eef0f6] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-5 rounded-full bg-white hover:bg-white/85 text-[#2f2f33] text-xs font-medium shadow-sm transition flex items-center gap-1.5 cursor-pointer"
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