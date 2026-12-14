import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import ApexLogo from "./ApexLogo";
import ProfileModal from "./ProfileModal";
import SettingsModal from "./SettingsModal";
import {
  getActiveSession,
  getAuthToken,
  logoutApexUser,
} from "./AuthGate";
import {
  Home,
  CheckSquare,
  Calendar,
  Zap,
  Timer,
  Target,
  Quote,
  CloudSun,
  Bot,
  Settings,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  LogOut,
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  ""
);

const ALL_NAV_ITEMS = [
  { id: "Home", label: "Home", desc: "Command center & widgets", icon: Home },
  { id: "Todo List", label: "Tasks", desc: "Action queue & priorities", icon: CheckSquare },
  { id: "Daily Planner", label: "Planner", desc: "Time-blocked schedule", icon: Calendar },
  { id: "Habits", label: "Habits", desc: "7-day streak matrix", icon: Zap },
  { id: "Pomodoro Timer", label: "Focus", desc: "Deep work timer & audio", icon: Timer },
  { id: "Daily Goals", label: "Goals", desc: "Daily milestone tracker", icon: Target },
  { id: "Motivation", label: "Mindset", desc: "Curated quotes & focus", icon: Quote },
  { id: "Weather", label: "Weather", desc: "Live telemetry & forecast", icon: CloudSun },
  { id: "Apex AI", label: "Apex AI", desc: "Workspace-aware copilot", icon: Bot, isAI: true },
];

export default function TopNavbar({ isCompact = false }) {
  const {
    activeTab,
    setActiveTab,
    userName,
    setUserName,
    userBio,
    setUserBio,
    userAvatar,
    setUserAvatar,
    todos = [],
    pomoSeconds,
    isPomoRunning,
  } = useDashboard();

  const [isHovered, setIsHovered] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Verify JWT session & sync profile from MongoDB on mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          logoutApexUser();
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !data?.user) return;

        localStorage.setItem("apex_active_session_v1", JSON.stringify(data.user));
        if (data.user.name && typeof setUserName === "function") {
          setUserName(data.user.name);
        }
        if (data.user.bio && typeof setUserBio === "function") {
          setUserBio(data.user.bio);
        }
        if (data.user.avatar && typeof setUserAvatar === "function") {
          setUserAvatar(data.user.avatar);
        }
        if (data.user.gender) {
          localStorage.setItem("dash_userGender", JSON.stringify(data.user.gender));
        }
      } catch {
        // Offline fallback: keep cached session
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setUserName, setUserBio, setUserAvatar]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [userAvatar]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleLogout = () => {
    const session = getActiveSession();
    if (session?.id) {
      localStorage.removeItem(`apex_ai_chat_threads_${session.id}`);
    }
    setIsMobileMenuOpen(false);
    logoutApexUser();
  };

  const pendingTodosCount = todos.filter((t) => !t.completed).length;

  const formatMiniPomo = (sec) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const collapsed = isCompact && !isHovered;
  const displayName = userName || "Sumit";
  const showAvatar = Boolean(userAvatar?.trim()) && !avatarFailed;

  const currentNavObj =
    ALL_NAV_ITEMS.find((item) => item.id === activeTab) || ALL_NAV_ITEMS[0];
  const coreNavItems = ALL_NAV_ITEMS.filter((item) => !item.isAI);
  const aiNavItem = ALL_NAV_ITEMS.find((item) => item.isAI);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* ========================================================
          MOBILE COMPACT GLASS BAR (md:hidden)
         ======================================================== */}
      <header className="md:hidden sticky top-0 z-40 px-3 pt-2.5 pb-1 pointer-events-none">
        <div className="pointer-events-auto flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-[#0B0C12]/90 backdrop-blur-2xl border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.85)] relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

          {/* Left: Menu + Active Section Title */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
              className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white active:scale-95 transition cursor-pointer shrink-0"
            >
              {isMobileMenuOpen ? (
                <X size={18} className="text-cyan-300" />
              ) : (
                <Menu size={18} />
              )}
            </button>

            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs font-extrabold tracking-tight text-white truncate">
                {currentNavObj.label}
              </span>
              {isPomoRunning && (
                <span className="px-1.5 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-mono font-bold animate-pulse">
                  {formatMiniPomo(pomoSeconds)}
                </span>
              )}
            </div>
          </div>

          {/* Right: Quick Apex AI Button */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectTab("Apex AI")}
              title="Open Apex AI"
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                activeTab === "Apex AI"
                  ? "bg-gradient-to-r from-cyan-500/30 to-fuchsia-500/30 border-cyan-400/60 text-white shadow-[0_0_14px_rgba(34,211,238,0.25)]"
                  : "bg-fuchsia-500/15 border-fuchsia-400/35 text-fuchsia-200"
              }`}
            >
              <Bot size={13} className="text-cyan-300" />
              <span>AI</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================
          DESKTOP FLOATING CYBER-GLASS DOCK (hidden md:block)
         ======================================================== */}
      <header className="hidden md:block sticky top-0 z-40 w-full px-4 lg:px-6 pt-3 pb-1.5 pointer-events-none">
        <nav
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          aria-label="Primary Navigation"
          className={`pointer-events-auto mx-auto rounded-2xl bg-[#090A10]/88 backdrop-blur-2xl border border-white/[0.13] shadow-[0_18px_45px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 relative ${
            collapsed ? "max-w-4xl px-3 py-1.5" : "max-w-[1260px] px-4 py-2"
          }`}
        >
          {/* Top Subtle Gradient Hairline */}
          <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent" />

          <div className="flex items-center justify-between gap-2.5">
            {/* Left: Brand Logo */}
            <button
              type="button"
              onClick={() => handleSelectTab("Home")}
              className="flex items-center gap-2 shrink-0 cursor-pointer focus:outline-none group"
              title="ApexFlow Home"
            >
              <ApexLogo size={27} showText={!collapsed} />
            </button>

            {/* Center: Clean Segmented Navigation Track + Elevated AI Button */}
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="flex items-center gap-0.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                {coreNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  let badgeText = null;
                  if (item.id === "Todo List" && pendingTodosCount > 0) {
                    badgeText = pendingTodosCount;
                  } else if (item.id === "Pomodoro Timer" && isPomoRunning) {
                    badgeText = formatMiniPomo(pomoSeconds);
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      title={item.label}
                      className={`relative flex items-center gap-1.5 rounded-lg font-medium transition-all duration-200 cursor-pointer shrink-0 ${
                        collapsed ? "px-2.5 py-1.5" : "px-2.5 lg:px-3 py-1.5 text-xs"
                      } ${
                        isActive
                          ? "bg-gradient-to-b from-white/[0.14] to-white/[0.07] text-white shadow-[0_2px_10px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.18)]"
                          : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]"
                      }`}
                    >
                      <Icon
                        size={14}
                        className={`shrink-0 transition-colors ${
                          isActive ? "text-cyan-300" : "text-zinc-400"
                        }`}
                      />
                      {!collapsed && (
                        <span className="tracking-tight">{item.label}</span>
                      )}

                      {badgeText !== null && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold leading-none ${
                            item.id === "Pomodoro Timer"
                              ? "bg-rose-500/25 text-rose-200 border border-rose-400/40 animate-pulse"
                              : "bg-cyan-500/20 text-cyan-200 border border-cyan-400/35"
                          }`}
                        >
                          {badgeText}
                        </span>
                      )}

                      {isActive && (
                        <span className="absolute bottom-0 inset-x-2.5 h-[2px] rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dedicated Elevated Apex AI Copilot Pill */}
              {aiNavItem && (
                <button
                  type="button"
                  onClick={() => handleSelectTab(aiNavItem.id)}
                  title="Apex AI Copilot"
                  className={`relative flex items-center gap-1.5 rounded-xl font-bold transition-all duration-200 cursor-pointer shrink-0 ${
                    collapsed ? "px-2.5 py-2" : "px-3 py-2 text-xs"
                  } ${
                    activeTab === aiNavItem.id
                      ? "bg-gradient-to-r from-cyan-500/30 via-indigo-500/30 to-fuchsia-500/30 border border-cyan-400/60 text-white shadow-[0_0_20px_rgba(34,211,238,0.28)]"
                      : "bg-gradient-to-r from-cyan-500/12 via-indigo-500/12 to-fuchsia-500/12 hover:from-cyan-500/22 hover:to-fuchsia-500/22 border border-fuchsia-400/30 hover:border-cyan-400/50 text-cyan-100"
                  }`}
                >
                  <Sparkles size={13} className="text-fuchsia-300 shrink-0" />
                  {!collapsed && <span>Apex AI</span>}
                </button>
              )}
            </div>

            {/* Right: Settings, Profile Avatar & Logout */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                aria-label="Workspace Settings"
                title="Settings & Backup"
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.09] hover:border-cyan-400/40 text-zinc-300 hover:text-cyan-300 transition cursor-pointer"
              >
                <Settings size={15} />
              </button>

              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                title={`${displayName} • Edit Profile`}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] hover:border-cyan-400/40 transition cursor-pointer shrink-0"
              >
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 p-[1.5px] shrink-0">
                  {showAvatar ? (
                    <img
                      src={userAvatar}
                      alt={displayName}
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full rounded-[6px] object-cover bg-[#0B0C12]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-[6px] bg-[#0B0C12] flex items-center justify-center font-extrabold text-white text-[11px] uppercase">
                      {displayName.charAt(0)}
                    </div>
                  )}
                </div>
                {!collapsed && (
                  <span className="hidden xl:inline text-xs font-semibold text-zinc-200 max-w-[84px] truncate">
                    {displayName}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.09] hover:border-rose-400/40 text-zinc-400 hover:text-rose-300 transition cursor-pointer"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* ========================================================
          MOBILE SLIDE-OVER DRAWER
         ======================================================== */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="md:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-start animate-fade-in"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[82%] max-w-[310px] h-full bg-[#090A10]/98 backdrop-blur-2xl border-r border-white/15 p-4 flex flex-col justify-between shadow-[20px_0_60px_rgba(0,0,0,0.95)] relative overflow-hidden"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500" />

            {/* Drawer Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <ApexLogo size={28} showText />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* User Profile Mini Card */}
              <div
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsProfileOpen(true);
                }}
                className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-2.5 cursor-pointer hover:border-cyan-400/40 transition"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 p-[1.5px] shrink-0">
                  {showAvatar ? (
                    <img
                      src={userAvatar}
                      alt={displayName}
                      className="w-full h-full rounded-[10px] object-cover bg-[#0B0C12]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-[10px] bg-[#0B0C12] flex items-center justify-center font-extrabold text-white text-xs uppercase">
                      {displayName.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {displayName}
                  </div>
                  <div className="text-[10px] text-zinc-400 truncate">
                    {userBio || "ApexFlow Workspace"}
                  </div>
                </div>
              </div>
            </div>

            {/* All 9 Navigation Links */}
            <div className="flex-1 overflow-y-auto my-3 space-y-1 pr-0.5 scrollbar-none">
              {ALL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                let badgeText = null;
                if (item.id === "Todo List" && pendingTodosCount > 0) {
                  badgeText = pendingTodosCount;
                } else if (item.id === "Pomodoro Timer" && isPomoRunning) {
                  badgeText = formatMiniPomo(pomoSeconds);
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 text-left transition cursor-pointer ${
                      isActive
                        ? item.isAI
                          ? "bg-gradient-to-r from-cyan-500/25 via-indigo-500/25 to-fuchsia-500/25 border-cyan-400/50 text-white shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                          : "bg-white/[0.1] border-cyan-400/40 text-cyan-200"
                        : "bg-transparent border-transparent hover:bg-white/[0.05] text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-2 rounded-xl border shrink-0 ${
                          isActive
                            ? "bg-cyan-500/20 border-cyan-400/40 text-cyan-300"
                            : item.isAI
                            ? "bg-fuchsia-500/15 border-fuchsia-400/30 text-fuchsia-300"
                            : "bg-white/[0.04] border-white/10 text-zinc-400"
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {item.label}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">
                          {item.desc}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {badgeText !== null && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                            item.id === "Pomodoro Timer"
                              ? "bg-rose-500/25 text-rose-200 border border-rose-400/40 animate-pulse"
                              : "bg-cyan-500/20 text-cyan-200 border border-cyan-400/35"
                          }`}
                        >
                          {badgeText}
                        </span>
                      )}
                      <ChevronRight
                        size={14}
                        className={isActive ? "text-cyan-300" : "text-zinc-600"}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Drawer Footer: Settings & Logout */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSettingsOpen(true);
                }}
                className="w-full py-2.5 px-3.5 rounded-2xl bg-white/[0.05] hover:bg-cyan-500/15 border border-white/12 hover:border-cyan-400/40 text-xs font-bold text-zinc-200 hover:text-cyan-200 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Settings size={15} className="text-cyan-400" />
                <span>Settings, API Key &amp; Backup</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 px-3.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 hover:border-rose-400/45 text-xs font-bold text-rose-200 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Modals */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
}