import { useState, useEffect } from 'react';
import { playNotificationSound } from '../utils/audio';
import { wallpapersList } from '../constants/wallpapers';
import { DashboardContext, useDashboard } from './dashboard-context';

// eslint-disable-next-line react-refresh/only-export-components
export { DashboardContext, useDashboard };

const defaultHabits = [
  { id: 1, name: 'DSA / LeetCode (2 Problems)', category: 'Coding', icon: 'Code', streak: 4, history: {} },
  { id: 2, name: 'Deep Work (90 Mins)', category: 'Focus', icon: 'Brain', streak: 6, history: {} },
  { id: 3, name: 'Daily Workout / Gym', category: 'Health', icon: 'Flame', streak: 3, history: {} },
  { id: 4, name: 'Read Tech / Cyber Article', category: 'Learning', icon: 'BookOpen', streak: 2, history: {} },
];

const defaultNotes = [
  {
    id: '1',
    title: 'Daily Scratchpad',
    content: `# ApexFlow Scratchpad 🚀\n- [x] Set up AI workspace\n- [ ] Complete daily study block\n\n\`\`\`javascript\nconsole.log("Peak focus achieved!");\n\`\`\``,
    updatedAt: new Date().toISOString()
  }
];

export function DashboardProvider({ children }) {
  const [userName, setUserName] = useState(() => localStorage.getItem('dash_user') || 'Sumit');
  const [userBio, setUserBio] = useState(() => localStorage.getItem('dash_bio') || 'Full-Stack Developer');
  const [userAvatar, setUserAvatar] = useState(() => localStorage.getItem('dash_avatar') || '');
  
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('Home');
  const [bgImage, setBgImage] = useState(() => {
    const saved = localStorage.getItem('dash_bg');
    return saved && saved.startsWith('http') ? saved : wallpapersList[0].url;
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('dash_sound');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Read securely from localStorage or Vite environment variable (.env.local)
  const [geminiApiKey, setGeminiApiKey] = useState(
    () => localStorage.getItem('dash_gemini_key') || import.meta.env.VITE_GEMINI_API_KEY || ''
  );

  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [isPomoRunning, setIsPomoRunning] = useState(false);

  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem('dash_todos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      return [
        { id: 1, text: 'Review ApexFlow UI updates and layout', completed: false, starred: false },
        { id: 2, text: 'Finish pending programming module', completed: true, starred: true }
      ];
    }
    return [
      { id: 1, text: 'Review ApexFlow UI updates and layout', completed: false, starred: false },
      { id: 2, text: 'Finish pending programming module', completed: true, starred: true }
    ];
  });

  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('dash_goals');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      return [
        { id: 1, text: 'Complete 3 hours of focused coding & study', completed: true },
        { id: 2, text: 'Push today’s work to GitHub repository', completed: false }
      ];
    }
    return [
      { id: 1, text: 'Complete 3 hours of focused coding & study', completed: true },
      { id: 2, text: 'Push today’s work to GitHub repository', completed: false }
    ];
  });

  const [habits, setHabits] = useState(() => {
    try {
      const saved = localStorage.getItem('dash_habits');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      return defaultHabits;
    }
    return defaultHabits;
  });

  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('dash_scratchpad_notes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      return defaultNotes;
    }
    return defaultNotes;
  });

  // Pomodoro Countdown Timer
  useEffect(() => {
    if (!isPomoRunning) return;

    const interval = setInterval(() => {
      setPomoSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsPomoRunning(false);
          if (soundEnabled) {
            playNotificationSound('complete');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPomoRunning, soundEnabled]);

  // Synchronize localStorage
  useEffect(() => { localStorage.setItem('dash_user', userName); }, [userName]);
  useEffect(() => { localStorage.setItem('dash_bio', userBio); }, [userBio]);
  useEffect(() => { localStorage.setItem('dash_avatar', userAvatar); }, [userAvatar]);
  useEffect(() => { localStorage.setItem('dash_bg', bgImage); }, [bgImage]);
  useEffect(() => { localStorage.setItem('dash_sound', JSON.stringify(soundEnabled)); }, [soundEnabled]);
  useEffect(() => { localStorage.setItem('dash_gemini_key', geminiApiKey); }, [geminiApiKey]);
  useEffect(() => { localStorage.setItem('dash_todos', JSON.stringify(todos)); }, [todos]);
  useEffect(() => { localStorage.setItem('dash_goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('dash_habits', JSON.stringify(habits)); }, [habits]);
  useEffect(() => { localStorage.setItem('dash_scratchpad_notes', JSON.stringify(notes)); }, [notes]);

  // 1. Export JSON Backup
  const exportBackupData = () => {
    const backupObject = {
      app: 'ApexFlow',
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      user: { name: userName, bio: userBio, avatar: userAvatar },
      settings: { soundEnabled, bgImage, isDarkMode, geminiApiKey },
      data: {
        todos,
        goals,
        habits,
        notes,
        planner: JSON.parse(localStorage.getItem('dash_planner') || '[]')
      }
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(backupObject, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute(
      'download',
      `ApexFlow_Backup_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // 2. Import & Restore JSON Backup
  const importBackupData = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);

          if (!parsed.data && !parsed.user) {
            throw new Error('Invalid JSON structure: missing ApexFlow schema.');
          }

          if (parsed.user) {
            if (parsed.user.name) setUserName(parsed.user.name);
            if (parsed.user.bio) setUserBio(parsed.user.bio);
            if (parsed.user.avatar) setUserAvatar(parsed.user.avatar);
          }

          if (parsed.settings) {
            if (parsed.settings.soundEnabled !== undefined) setSoundEnabled(parsed.settings.soundEnabled);
            if (parsed.settings.bgImage) setBgImage(parsed.settings.bgImage);
            if (parsed.settings.isDarkMode !== undefined) setIsDarkMode(parsed.settings.isDarkMode);
            if (parsed.settings.geminiApiKey) setGeminiApiKey(parsed.settings.geminiApiKey);
          }

          if (parsed.data) {
            if (Array.isArray(parsed.data.todos)) setTodos(parsed.data.todos);
            if (Array.isArray(parsed.data.goals)) setGoals(parsed.data.goals);
            if (Array.isArray(parsed.data.habits)) setHabits(parsed.data.habits);
            if (Array.isArray(parsed.data.notes)) setNotes(parsed.data.notes);
            if (Array.isArray(parsed.data.planner)) {
              localStorage.setItem('dash_planner', JSON.stringify(parsed.data.planner));
            }
          }

          resolve({ success: true, message: 'ApexFlow data restored successfully!' });
        } catch (err) {
          reject(new Error(err.message || 'Corrupted or invalid JSON file.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read backup file.'));
      reader.readAsText(file);
    });
  };

  // 3. Reset All Workspace Data
  const resetAllData = () => {
    localStorage.clear();
    setUserName('Sumit');
    setUserBio('Full-Stack Developer');
    setUserAvatar('');
    setGeminiApiKey(import.meta.env.VITE_GEMINI_API_KEY || '');
    setTodos([
      { id: 1, text: 'Review ApexFlow UI updates and layout', completed: false, starred: false },
      { id: 2, text: 'Finish pending programming module', completed: true, starred: true }
    ]);
    setGoals([
      { id: 1, text: 'Complete 3 hours of focused coding & study', completed: true },
      { id: 2, text: 'Push today’s work to GitHub repository', completed: false }
    ]);
    setHabits(defaultHabits);
    setNotes(defaultNotes);
    setBgImage(wallpapersList[0].url);
  };

  const completedTodos = todos.filter((t) => t.completed).length;
  const completedGoals = goals.filter((g) => g.completed).length;
  const totalPoints = completedTodos * 5 + completedGoals * 10 + 10;

  return (
    <DashboardContext.Provider
      value={{
        userName,
        setUserName,
        userBio,
        setUserBio,
        userAvatar,
        setUserAvatar,
        isDarkMode,
        setIsDarkMode,
        activeTab,
        setActiveTab,
        bgImage,
        setBgImage,
        soundEnabled,
        setSoundEnabled,
        geminiApiKey,
        setGeminiApiKey,
        pomoSeconds,
        setPomoSeconds,
        isPomoRunning,
        setIsPomoRunning,
        todos,
        setTodos,
        goals,
        setGoals,
        habits,
        setHabits,
        notes,
        setNotes,
        totalPoints,
        completedTodos,
        completedGoals,
        exportBackupData,
        importBackupData,
        resetAllData
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export default DashboardProvider;