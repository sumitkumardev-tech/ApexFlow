import React, { useEffect, useState } from "react";
import { DashboardProvider, useDashboard } from "./context/DashboardContext";
import AuthGate, { getActiveSession } from "./components/AuthGate";
import LandingPage from "./components/LandingPage";
import TopNavbar from "./components/TopNavbar";

import HomeView from "./views/HomeView";
import TodoView from "./views/TodoView";
import PlannerView from "./views/PlannerView";
import HabitsView from "./views/HabitsView";
import PomodoroView from "./views/PomodoroView";
import GoalsView from "./views/GoalsView";
import MotivationView from "./views/MotivationView";
import WeatherView from "./views/WeatherView";
import AIChatView from "./views/AIChatView";

const VIEW_MAP = {
  Home: HomeView,
  "Todo List": TodoView,
  "Daily Planner": PlannerView,
  Habits: HabitsView,
  "Pomodoro Timer": PomodoroView,
  "Daily Goals": GoalsView,
  Motivation: MotivationView,
  Weather: WeatherView,
  "Apex AI": AIChatView,
};

function DashboardLayout() {
  const { activeTab, isDarkMode } = useDashboard();
  const ActiveComponent = VIEW_MAP[activeTab] || HomeView;
  const isAIChat = activeTab === "Apex AI";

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

  // Sync dark/light theme attribute & class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", Boolean(isDarkMode));
    root.setAttribute("data-theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  return (
    <div
      style={{ fontFamily: '"Onest", sans-serif' }}
      className={`relative transition-colors duration-300 flex flex-col ${
        isDarkMode
          ? "bg-[#04050c] text-[#eef0f6] selection:bg-white/20 selection:text-white"
          : "bg-[#f3f5fa] text-[#1a1c23] selection:bg-indigo-500/20 selection:text-[#1a1c23]"
      } ${
        isAIChat ? "h-screen overflow-hidden" : "min-h-screen overflow-x-hidden"
      }`}
    >
      {/* Ambient Glass Background Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className={`absolute -top-32 left-1/4 w-[480px] h-[480px] rounded-full blur-[130px] ${
            isDarkMode ? "bg-cyan-500/[0.07]" : "bg-cyan-500/[0.14]"
          }`}
        />
        <div
          className={`absolute top-1/3 -right-24 w-[420px] h-[420px] rounded-full blur-[130px] ${
            isDarkMode ? "bg-indigo-500/[0.08]" : "bg-indigo-500/[0.14]"
          }`}
        />
        <div
          className={`absolute -bottom-32 left-1/3 w-[460px] h-[460px] rounded-full blur-[130px] ${
            isDarkMode ? "bg-fuchsia-500/[0.06]" : "bg-fuchsia-500/[0.12]"
          }`}
        />
      </div>

      {/* Floating Glass Navbar (same normal state across all views including Apex AI) */}
      <TopNavbar isCompact={false} />

      {/* Main View Container */}
      <main
        className={`relative z-10 flex-1 w-full max-w-[1380px] mx-auto px-3 sm:px-6 ${
          isAIChat ? "min-h-0 py-2.5 overflow-hidden" : "pt-4 pb-10"
        }`}
      >
        <ActiveComponent />
      </main>
    </div>
  );
}

export default function App() {
  const [sessionUser, setSessionUser] = useState(() => getActiveSession());
  const [showAuth, setShowAuth] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState("login");
  const [authInitialEmail, setAuthInitialEmail] = useState("");

  useEffect(() => {
    const syncAuth = () => {
      const nextSession = getActiveSession();
      setSessionUser(nextSession);
      if (!nextSession) {
        setShowAuth(false);
      }
    };
    window.addEventListener("apex:auth-changed", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("apex:auth-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  if (!sessionUser) {
    if (!showAuth) {
      return (
        <LandingPage
          onLogin={() => {
            setAuthInitialMode("login");
            setAuthInitialEmail("");
            setShowAuth(true);
          }}
          onGetStarted={(prefilledEmail = "") => {
            setAuthInitialMode("signup");
            setAuthInitialEmail(prefilledEmail);
            setShowAuth(true);
          }}
        />
      );
    }

    return (
      <AuthGate
        initialMode={authInitialMode}
        initialEmail={authInitialEmail}
        onBackToLanding={() => setShowAuth(false)}
        onAuthenticated={(user) => {
          setSessionUser(user);
          setShowAuth(false);
        }}
      />
    );
  }

  return (
    <DashboardProvider key={sessionUser.id}>
      <DashboardLayout />
    </DashboardProvider>
  );
}