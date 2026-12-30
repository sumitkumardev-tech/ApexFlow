import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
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

function FlowLogo({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 9c2.5 0 2.5 4.2 5 4.2S10 9 12 9s2.5 4.2 5 4.2S19.5 9 21.5 9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M2.5 15c2.5 0 2.5 4.2 5 4.2S10 15 12 15s2.5 4.2 5 4.2S19.5 15 21.5 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

const ALL_NAV_ITEMS = [
  { id: "Home", label: "Home", desc: "Command center & widgets", icon: Home },
  { id: "Todo List", label: "Tasks", desc: "Action queue & priorities", icon: CheckSquare },
  { id: "Daily Planner", label: "Planner", desc: "Time-blocked schedule", icon: Calendar },
  { id: "Habits", label: "Habits", desc: "21-day streak matrix", icon: Zap },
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

  // Keep navbar in the same normal state on Apex AI as on all other sections
  const effectiveCompact = activeTab === "Apex AI" ? false : isCompact;
  const collapsed = effectiveCompact && !isHovered;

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
      <header
        style={{ fontFamily: '"Onest", sans-serif' }}
        className="md:hidden sticky top-0 z-40 px-3 pt-2.5 pb-1 pointer-events-none"
      >
        <div className="pointer-events-auto flex items-center justify-between gap-2 px-2.5 py-2 rounded-full bg-[#04050c]/88 backdrop-blur-2xl border border-white/[0.16] shadow-[0_14px_36px_rgba(0,0,0,0.75)] relative overflow-hidden">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
              className="h-9 w-9 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[#eef0f6] active:scale-95 flex items-center justify-center transition cursor-pointer shrink-0"
            >
              {isMobileMenuOpen ? (
                <X size={17} className="text-cyan-300" />
              ) : (
                <Menu size={17} />
              )}
            </button>

            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs font-medium tracking-tight text-[#eef0f6] truncate whitespace-nowrap">
                {currentNavObj.label}
              </span>
              {isPomoRunning && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-medium tabular-nums whitespace-nowrap shrink-0 animate-pulse">
                  {formatMiniPomo(pomoSeconds)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectTab("Apex AI")}
              title="Open Apex AI"
              className={`h-9 px-3.5 rounded-full border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === "Apex AI"
                  ? "bg-white text-[#2f2f33] border-white shadow-sm"
                  : "bg-white/[0.08] hover:bg-white/[0.14] border-white/[0.16] text-[#eef0f6]"
              }`}
            >
              <Bot
                size={13}
                className={
                  activeTab === "Apex AI" ? "text-[#2f2f33]" : "text-cyan-300"
                }
              />
              <span>AI</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================
          DESKTOP FLOATING GLASS DOCK (hidden md:block)
         ======================================================== */}
      <header
        style={{ fontFamily: '"Onest", sans-serif' }}
        className="hidden md:block sticky top-0 z-40 w-full px-4 lg:px-6 pt-3 pb-1.5 pointer-events-none"
      >
        <nav
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          aria-label="Primary Navigation"
          className="pointer-events-auto mx-auto max-w-[1260px] px-4 py-2 rounded-full bg-[#04050c]/85 backdrop-blur-2xl border border-white/[0.16] shadow-[0_20px_50px_rgba(0,0,0,0.72)] relative"
        >
          <div className="flex items-center justify-between gap-2.5 whitespace-nowrap">
            {/* Left: FlowLogo Brand Pill */}
            <button
              type="button"
              onClick={() => handleSelectTab("Home")}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] text-[#eef0f6] whitespace-nowrap shrink-0 cursor-pointer focus:outline-none transition-colors"
              title="ApexFlow Home"
            >
              <FlowLogo size={18} />
              {!collapsed && (
                <span className="text-xs font-medium tracking-tight">
                  ApexFlow
                </span>
              )}
            </button>

            {/* Center: Segmented Pill Track + Apex AI Pill */}
            <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              <div className="flex items-center gap-0.5 p-1 rounded-full bg-white/[0.05] border border-white/[0.12] shrink-0">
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
                      className={`relative flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                        collapsed ? "px-2.5 py-1.5" : "px-3 py-1.5 text-xs"
                      } ${
                        isActive
                          ? "bg-white text-[#2f2f33] shadow-sm"
                          : "text-[#b9becf] hover:text-white hover:bg-white/[0.08]"
                      }`}
                    >
                      <Icon
                        size={14}
                        className={`shrink-0 ${
                          isActive ? "text-[#2f2f33]" : "text-[#b9becf]"
                        }`}
                      />
                      {!collapsed && (
                        <span className="tracking-tight">{item.label}</span>
                      )}

                      {badgeText !== null && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium leading-none tabular-nums shrink-0 ${
                            item.id === "Pomodoro Timer"
                              ? "bg-rose-500/25 text-rose-200 border border-rose-400/40 animate-pulse"
                              : isActive
                              ? "bg-[#04050c]/15 text-[#2f2f33]"
                              : "bg-white/[0.12] text-[#eef0f6]"
                          }`}
                        >
                          {badgeText}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dedicated Apex AI Copilot Pill */}
              {aiNavItem && (
                <button
                  type="button"
                  onClick={() => handleSelectTab(aiNavItem.id)}
                  title="Apex AI Copilot"
                  className={`relative flex items-center gap-1.5 rounded-full font-medium border whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                    collapsed ? "px-3 py-1.5" : "px-3.5 py-1.5 text-xs"
                  } ${
                    activeTab === aiNavItem.id
                      ? "bg-white text-[#2f2f33] border-white shadow-sm"
                      : "bg-white/[0.08] hover:bg-white/[0.15] border-white/[0.16] text-[#eef0f6]"
                  }`}
                >
                  <Sparkles
                    size={13}
                    className={`shrink-0 ${
                      activeTab === aiNavItem.id
                        ? "text-[#2f2f33]"
                        : "text-cyan-300"
                    }`}
                  />
                  {!collapsed && <span>Apex AI</span>}
                </button>
              )}
            </div>

            {/* Right: Settings, Profile Avatar & Logout */}
            <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                aria-label="Workspace Settings"
                title="Settings & Backup"
                className="h-9 w-9 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] text-[#b9becf] hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <Settings size={15} />
              </button>

              <button
                type="button"
                onClick={() => setIsProfileOpen(true)}
                title={`${displayName} • Edit Profile`}
                className="h-9 flex items-center gap-2 pl-1.5 pr-3 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.14] shrink-0 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-white/20 p-[1px] shrink-0">
                  {showAvatar ? (
                    <img
                      src={userAvatar}
                      alt={displayName}
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full rounded-full object-cover bg-[#04050c]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#04050c] flex items-center justify-center font-medium text-[#eef0f6] text-[11px] uppercase">
                      {displayName.charAt(0)}
                    </div>
                  )}
                </div>
                {!collapsed && (
                  <span className="hidden xl:inline text-xs font-medium text-[#eef0f6] max-w-[84px] truncate">
                    {displayName}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
                className="h-9 w-9 rounded-full bg-white/[0.06] hover:bg-rose-500/15 border border-white/[0.14] hover:border-rose-400/40 text-[#b9becf] hover:text-rose-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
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
          style={{ fontFamily: '"Onest", sans-serif' }}
          className="md:hidden fixed inset-0 z-50 bg-[#04050c]/80 backdrop-blur-md flex justify-start animate-fade-in"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[82%] max-w-[310px] h-full bg-[#04050c]/96 backdrop-blur-2xl border-r border-white/[0.16] p-4 flex flex-col justify-between shadow-[20px_0_60px_rgba(0,0,0,0.85)] relative overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.12]">
                <div className="flex items-center gap-2 text-[#eef0f6]">
                  <div className="w-8 h-8 rounded-full bg-white/[0.08] border border-white/[0.16] flex items-center justify-center">
                    <FlowLogo size={16} />
                  </div>
                  <span className="text-sm font-medium tracking-tight">
                    ApexFlow
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="h-8 w-8 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[#b9becf] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* User Profile Mini Card */}
              <div
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsProfileOpen(true);
                }}
                className="p-3 rounded-2xl bg-white/[0.06] border border-white/[0.14] flex items-center gap-2.5 cursor-pointer hover:bg-white/[0.1] transition"
              >
                <div className="w-9 h-9 rounded-full bg-white/15 p-[1px] shrink-0">
                  {showAvatar ? (
                    <img
                      src={userAvatar}
                      alt={displayName}
                      className="w-full h-full rounded-full object-cover bg-[#04050c]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#04050c] flex items-center justify-center font-medium text-[#eef0f6] text-xs uppercase">
                      {displayName.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#eef0f6] truncate">
                    {displayName}
                  </div>
                  <div className="text-[11px] text-[#b9becf] truncate">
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
                        ? "bg-white text-[#2f2f33] border-white shadow-sm"
                        : "bg-transparent border-transparent hover:bg-white/[0.08] text-[#eef0f6]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-8 w-8 rounded-full border flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-[#04050c]/10 border-[#04050c]/15 text-[#2f2f33]"
                            : "bg-white/[0.06] border-white/[0.12] text-[#b9becf]"
                        }`}
                      >
                        <Icon size={15} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">
                          {item.label}
                        </div>
                        <div
                          className={`text-[10px] truncate ${
                            isActive ? "text-[#2f2f33]/75" : "text-[#b9becf]"
                          }`}
                        >
                          {item.desc}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {badgeText !== null && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium tabular-nums ${
                            item.id === "Pomodoro Timer"
                              ? "bg-rose-500/25 text-rose-200 border border-rose-400/40 animate-pulse"
                              : isActive
                              ? "bg-[#04050c]/15 text-[#2f2f33]"
                              : "bg-white/[0.12] text-[#eef0f6]"
                          }`}
                        >
                          {badgeText}
                        </span>
                      )}
                      <ChevronRight
                        size={14}
                        className={
                          isActive ? "text-[#2f2f33]" : "text-[#b9becf]/60"
                        }
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Drawer Footer: Settings & Logout */}
            <div className="pt-3 border-t border-white/[0.12] space-y-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSettingsOpen(true);
                }}
                className="h-10 w-full px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-xs font-medium text-[#eef0f6] flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Settings size={15} className="text-cyan-300" />
                <span>Settings &amp; Backup</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="h-10 w-full px-4 rounded-full bg-rose-500/12 hover:bg-rose-500/22 border border-rose-400/30 text-xs font-medium text-rose-200 flex items-center justify-center gap-2 transition cursor-pointer"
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