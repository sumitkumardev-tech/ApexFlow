import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { Calendar, CheckCircle2, Flame, Award, Clock } from 'lucide-react';

export default function Header() {
  const { userName, todos, streak, points, isDarkMode } = useDashboard();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const completedTodos = todos.filter(t => t.completed).length;
  const focusPercentage = todos.length > 0 ? Math.round((completedTodos / todos.length) * 100) : 100;

  const getGreeting = () => {
    const hour = time.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Night';
  };

  return (
    <header className={`flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
      {/* Title */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          {getGreeting()}, {userName || 'Ravsaheb'}!
        </h2>
        <p className="text-xs opacity-75 mt-0.5">Let's make today productive and amazing! ✨</p>
      </div>

      {/* Stats Cards */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Date & Time pill */}
        <div className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl ${isDarkMode ? 'glass-panel' : 'glass-panel-light'} text-xs font-medium`}>
          <Calendar size={14} className="text-sky-400" />
          <span>{time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
          <span className="opacity-40">|</span>
          <Clock size={14} className="text-purple-400" />
          <span className="font-semibold">{time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>

        {/* Focus */}
        <div className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl ${isDarkMode ? 'glass-panel' : 'glass-panel-light'} text-xs font-medium`}>
          <div className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />
          <span className="opacity-70">Today's Focus:</span>
          <span className="font-bold text-purple-400">{focusPercentage}%</span>
        </div>

        {/* Tasks Completed */}
        <div className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl ${isDarkMode ? 'glass-panel' : 'glass-panel-light'} text-xs font-medium`}>
          <CheckCircle2 size={14} className="text-emerald-400" />
          <span className="opacity-70">Tasks:</span>
          <span className="font-bold text-emerald-400">{completedTodos}/{todos.length}</span>
        </div>

        {/* Streak */}
        <div className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl ${isDarkMode ? 'glass-panel' : 'glass-panel-light'} text-xs font-medium`}>
          <Flame size={14} className="text-orange-400" />
          <span className="opacity-70">Streak:</span>
          <span className="font-bold text-orange-400">{streak} Days</span>
        </div>

        {/* Total Points */}
        <div className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl ${isDarkMode ? 'glass-panel' : 'glass-panel-light'} text-xs font-medium`}>
          <Award size={14} className="text-amber-400" />
          <span className="font-bold text-amber-300">{points} pts</span>
        </div>

        {/* Profile Avatar Pill */}
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-md">
          {userName ? userName.charAt(0).toUpperCase() : 'R'}
        </div>
      </div>
    </header>
  );
}