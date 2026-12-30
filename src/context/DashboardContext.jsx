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

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function DashboardProvider({ children }) {
  const [activeTab, setActiveTab] = useState("Home");

  // User Profile & Preferences (Onest + #04050c glass theme defaults)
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
    try {
      localStorage.removeItem("dash_geminiApiKey");
      localStorage.removeItem("dash_groqApiKey");
    } catch {
      // Ignore
    }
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
  const [notes, setNotes] = useState(() =>
    readStorage("dash_scratchpad_notes", [])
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
  useEffect(() => writeStorage("dash_userName", userName), [userName]);
  useEffect(() => writeStorage("dash_userBio", userBio), [userBio]);
  useEffect(() => writeStorage("dash_userAvatar", userAvatar), [userAvatar]);
  useEffect(() => writeStorage("dash_userGender", userGender), [userGender]);
  useEffect(() => writeStorage("dash_hasWelcomed", hasWelcomed), [hasWelcomed]);
  useEffect(() => writeStorage("dash_isDarkMode", isDarkMode), [isDarkMode]);
  useEffect(() => writeStorage("dash_bgImage", bgImage), [bgImage]);
  useEffect(() => writeStorage("dash_soundEnabled", soundEnabled), [soundEnabled]);
  useEffect(() => writeStorage("dash_todos", todos), [todos]);
  useEffect(() => writeStorage("dash_goals", goals), [goals]);
  useEffect(() => writeStorage("dash_habits", habits), [habits]);
  useEffect(() => writeStorage("dash_plannerBlocks", plannerBlocks), [plannerBlocks]);
  useEffect(() => writeStorage("dash_pomoSessions", pomoSessions), [pomoSessions]);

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

  const setStreak = useMemo(() => () => {}, []);

  // Cloud Sync: Auto-load & debounced auto-save to MongoDB (/api/workspace)
  useWorkspaceCloudSync({
    todos,
    setTodos,
    habits,
    setHabits,
    streak,
    setStreak,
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

  const exportBackupData = () => {
    const payload = {
      app: "ApexFlow",
      exportedAt: new Date().toISOString(),
      profile: { userName, userBio, userGender },
      preferences: { isDarkMode, soundEnabled, bgImage },
      workspace: { todos, goals, habits, plannerBlocks, notes, pomoSessions },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `apexflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const importBackupData = async (file) => {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const ws = parsed?.workspace || parsed;

    if (!ws || typeof ws !== "object") {
      throw new Error("Backup JSON does not contain workspace data.");
    }

    if (Array.isArray(ws.todos)) setTodos(ws.todos);
    if (Array.isArray(ws.goals)) setGoals(ws.goals);
    if (Array.isArray(ws.habits)) setHabits(ws.habits);
    if (Array.isArray(ws.plannerBlocks)) setPlannerBlocks(ws.plannerBlocks);
    if (Array.isArray(ws.notes)) {
      setNotes(ws.notes);
      writeStorage("dash_scratchpad_notes", ws.notes);
    }
    if (typeof ws.pomoSessions === "number") setPomoSessions(ws.pomoSessions);

    if (parsed?.profile?.userName) setUserName(parsed.profile.userName);
    if (typeof parsed?.profile?.userBio === "string") setUserBio(parsed.profile.userBio);
    if (typeof parsed?.preferences?.isDarkMode === "boolean") {
      setIsDarkMode(parsed.preferences.isDarkMode);
    }
    if (typeof parsed?.preferences?.soundEnabled === "boolean") {
      setSoundEnabled(parsed.preferences.soundEnabled);
    }

    return { message: "Workspace backup restored successfully!" };
  };

  const resetAllData = () => {
    setTodos(DEFAULT_TODOS);
    setGoals(DEFAULT_GOALS);
    setHabits(DEFAULT_HABITS);
    setPlannerBlocks([]);
    setNotes([]);
    setPomoSessions(0);
    setPomoSeconds(25 * 60);
    setIsPomoRunning(false);
    setBgImage(DEFAULT_WALLPAPER);

    [
      "dash_todos",
      "dash_goals",
      "dash_habits",
      "dash_plannerBlocks",
      "dash_scratchpad_notes",
      "dash_scratchpad",
      "dash_pomoSessions",
      "dash_bgImage",
    ].forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // Ignore
      }
    });
  };

  const value = useMemo(
    () => ({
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
      notes,
      setNotes,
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
      exportBackupData,
      importBackupData,
      resetAllData,
    }),
    [
      activeTab,
      userName,
      userBio,
      userAvatar,
      userGender,
      hasWelcomed,
      isDarkMode,
      bgImage,
      soundEnabled,
      todos,
      goals,
      habits,
      plannerBlocks,
      notes,
      pomoSeconds,
      isPomoRunning,
      pomoSessions,
      completedTodos,
      completedGoals,
      streak,
      totalPoints,
    ]
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}