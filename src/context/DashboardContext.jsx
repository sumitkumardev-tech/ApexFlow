import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { playNotificationSound } from "../utils/audio";
import { wallpapersList } from "../constants/wallpapers";
import { useWorkspaceCloudSync } from "../hooks/useWorkspaceCloudSync";

export const DashboardContext = createContext(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return ctx;
}

const DEFAULT_WALLPAPER =
  wallpapersList?.[0]?.url ||
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2064&auto=format&fit=crop";

const DEFAULT_TODOS = [
  {
    id: 1,
    text: "Complete core ApexFlow workspace setup",
    tag: "Dev",
    completed: false,
    starred: true,
  },
  {
    id: 2,
    text: "Review daily goals & 25-min deep focus session",
    tag: "Study",
    completed: false,
    starred: false,
  },
];

const DEFAULT_GOALS = [
  { id: 1, title: "Complete 2 Deep Work Pomodoro Sessions", completed: false },
  { id: 2, title: "Ship clean code & push to GitHub", completed: false },
];

const DEFAULT_HABITS = [
  {
    id: 1,
    name: "60 Min Focused Coding",
    category: "Coding",
    streak: 1,
    history: {},
  },
  {
    id: 2,
    name: "Zero-Distraction Morning Sprint",
    category: "Focus",
    streak: 0,
    history: {},
  },
];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function DashboardProvider({ children }) {
  const [activeTab, setActiveTab] = useState("Home");

  // User Profile & Preferences
  const [userName, setUserName] = useState(() =>
    readStorage("dash_userName", "Sumit")
  );
  const [userBio, setUserBio] = useState(() =>
    readStorage("dash_userBio", "Cyber Security & Full Stack Dev")
  );
  const [userAvatar, setUserAvatar] = useState(() =>
    readStorage("dash_userAvatar", "")
  );
  const [userGender, setUserGender] = useState(() =>
    readStorage("dash_userGender", "male")
  );
  const [hasWelcomed, setHasWelcomed] = useState(() =>
    readStorage("dash_hasWelcomed", false)
  );

  // Theme & Backdrop
  const [isDarkMode, setIsDarkMode] = useState(() =>
    readStorage("dash_isDarkMode", true)
  );
  const [bgImage, setBgImage] = useState(() =>
    readStorage("dash_bgImage", DEFAULT_WALLPAPER)
  );
  const [soundEnabled, setSoundEnabled] = useState(() =>
    readStorage("dash_soundEnabled", true)
  );

  // Clean up any legacy client-side API key from browser storage
  useEffect(() => {
    localStorage.removeItem("dash_geminiApiKey");
    localStorage.removeItem("dash_groqApiKey");
  }, []);

  // Core Productivity Entities
  const [todos, setTodos] = useState(() =>
    readStorage("dash_todos", DEFAULT_TODOS)
  );
  const [goals, setGoals] = useState(() =>
    readStorage("dash_goals", DEFAULT_GOALS)
  );
  const [habits, setHabits] = useState(() =>
    readStorage("dash_habits", DEFAULT_HABITS)
  );
  const [plannerBlocks, setPlannerBlocks] = useState(() =>
    readStorage("dash_plannerBlocks", [])
  );

  // Global Pomodoro Timer State
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [isPomoRunning, setIsPomoRunning] = useState(false);
  const [pomoSessions, setPomoSessions] = useState(() =>
    readStorage("dash_pomoSessions", 0)
  );

  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem("dash_userName", JSON.stringify(userName));
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("dash_userBio", JSON.stringify(userBio));
  }, [userBio]);

  useEffect(() => {
    localStorage.setItem("dash_userAvatar", JSON.stringify(userAvatar));
  }, [userAvatar]);

  useEffect(() => {
    localStorage.setItem("dash_userGender", JSON.stringify(userGender));
  }, [userGender]);

  useEffect(() => {
    localStorage.setItem("dash_hasWelcomed", JSON.stringify(hasWelcomed));
  }, [hasWelcomed]);

  useEffect(() => {
    localStorage.setItem("dash_isDarkMode", JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem("dash_bgImage", JSON.stringify(bgImage));
  }, [bgImage]);

  useEffect(() => {
    localStorage.setItem("dash_soundEnabled", JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem("dash_todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("dash_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("dash_habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("dash_plannerBlocks", JSON.stringify(plannerBlocks));
  }, [plannerBlocks]);

  useEffect(() => {
    localStorage.setItem("dash_pomoSessions", JSON.stringify(pomoSessions));
  }, [pomoSessions]);

  // Global Pomodoro Countdown Interval
  useEffect(() => {
    if (!isPomoRunning) return;

    const interval = setInterval(() => {
      setPomoSeconds((prev) => {
        if (prev <= 1) {
          setIsPomoRunning(false);
          setPomoSessions((s) => s + 1);
          if (soundEnabledRef.current) {
            playNotificationSound("complete");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPomoRunning]);

  // Computed Metrics
  const completedTodos = useMemo(
    () => (Array.isArray(todos) ? todos.filter((t) => t.completed).length : 0),
    [todos]
  );

  const completedGoals = useMemo(
    () => (Array.isArray(goals) ? goals.filter((g) => g.completed).length : 0),
    [goals]
  );

  const streak = useMemo(() => {
    if (!Array.isArray(habits) || habits.length === 0) return 0;
    return habits.reduce((max, h) => (h.streak > max ? h.streak : max), 0);
  }, [habits]);

  // Cloud Sync: Auto-load & debounced auto-save to MongoDB (/api/workspace)
  useWorkspaceCloudSync({
    todos,
    setTodos,
    habits,
    setHabits,
    streak,
    goals,
    setGoals,
    plannerBlocks,
    setPlannerBlocks,
  });

  const totalPoints = useMemo(() => {
    return (
      completedTodos * 5 +
      completedGoals * 20 +
      pomoSessions * 15 +
      streak * 10
    );
  }, [completedTodos, completedGoals, pomoSessions, streak]);

  const value = {
    activeTab,
    setActiveTab,
    userName,
    setUserName,
    userBio,
    setUserBio,
    userAvatar,
    setUserAvatar,
    userGender,
    setUserGender,
    hasWelcomed,
    setHasWelcomed,
    isDarkMode,
    setIsDarkMode,
    bgImage,
    setBgImage,
    soundEnabled,
    setSoundEnabled,
    todos,
    setTodos,
    goals,
    setGoals,
    habits,
    setHabits,
    plannerBlocks,
    setPlannerBlocks,
    pomoSeconds,
    setPomoSeconds,
    isPomoRunning,
    setIsPomoRunning,
    pomoSessions,
    setPomoSessions,
    completedTodos,
    completedGoals,
    streak,
    totalPoints,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}