import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import SettingsModal from './SettingsModal';
import ProfileModal from './ProfileModal';
import ApexLogo from './ApexLogo';
import { Bot } from 'lucide-react';
import {
  Home,
  CheckSquare,
  Calendar,
  Zap,
  Timer,
  Target,
  Quote,
  CloudSun,
  Settings,
  Menu,
  X,
  ShieldCheck,
  Award
} from 'lucide-react';

const navItems = [
  { name: 'Home', icon: Home, tab: 'Home' },
  { name: 'Todo List', icon: CheckSquare, tab: 'Todo List' },
  { name: 'Daily Planner', icon: Calendar, tab: 'Daily Planner' },
  { name: 'Habits', icon: Zap, tab: 'Habits' },
  { name: 'Pomodoro Timer', icon: Timer, tab: 'Pomodoro Timer' },
  { name: 'Daily Goals', icon: Target, tab: 'Daily Goals' },
  { name: 'Motivation', icon: Quote, tab: 'Motivation' },
  { name: 'Weather', icon: CloudSun, tab: 'Weather' },
  { name: 'Apex AI', icon: Bot, tab: 'Apex AI' }
];

export default function Sidebar() {
  const {
    activeTab,
    setActiveTab,
    userName,
    userBio,
    userAvatar,
    totalPoints,
    isDarkMode
  } = useDashboard();

  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setIsOpenMobile(false);
  };

  return (
    <>
      {/* Mobile Top Navbar Trigger (Clean Header - No Profile Icon) */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 p-3 flex items-center justify-between glass-ui border-b border-white/10 text-white backdrop-blur-xl">
        <button
          onClick={() => setIsOpenMobile(!isOpenMobile)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
          title="Toggle Navigation"
        >
          {isOpenMobile ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Mobile ApexFlow Logo */}
        <ApexLogo size={24} showText={true} />

        {/* Empty Spacer to keep Logo perfectly centered */}
        <div className="w-9" />
      </div>

      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div
          onClick={() => setIsOpenMobile(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-fade-in"
        />
      )}

      {/* Main Sidebar Shell */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 md:w-60 lg:w-64 p-4 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        } ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
      >
        <div className="flex flex-col h-full rounded-3xl glass-ui border border-white/15 p-4 justify-between shadow-2xl backdrop-blur-2xl overflow-hidden">
          <div className="space-y-3.5">
            {/* Desktop ApexFlow Brand Header */}
            <div className="px-1 pt-1 pb-2 border-b border-white/10 flex items-center">
              <ApexLogo size={30} showText={true} />
            </div>

            {/* Profile Summary Card (Accessible inside Sidebar Menu) */}
            <div
              onClick={() => setIsProfileOpen(true)}
              className="p-3 rounded-2xl bg-black/30 hover:bg-black/40 border border-white/10 transition-all cursor-pointer group flex items-center gap-3"
              title="Click to view & edit Profile"
            >
              <div className="relative shrink-0">
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt="User"
                    className="w-10 h-10 rounded-xl object-cover border border-purple-400/50 shadow-md group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow-md border border-purple-400/40 uppercase group-hover:scale-105 transition-transform">
                    {userName ? userName.charAt(0) : 'U'}
                  </div>
                )}
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-black" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <h3 className="font-bold text-xs truncate text-white group-hover:text-purple-300 transition-colors">
                    {userName || 'Sumit'}
                  </h3>
                  <ShieldCheck size={13} className="text-sky-400 shrink-0" />
                </div>
                <p className="text-[10px] text-gray-400 truncate mt-0.5">
                  {userBio || 'Full-Stack Developer'}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-amber-300 font-mono font-semibold mt-1">
                  <Award size={11} className="text-amber-400" /> {totalPoints} pts
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-340px)] md:max-h-[calc(100vh-300px)] scrollbar-none pr-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.tab;
                return (
                  <button
                    key={item.tab}
                    onClick={() => handleTabClick(item.tab)}
                    className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-xs font-semibold transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-400/40 text-white shadow-lg shadow-purple-600/30 translate-x-1'
                        : 'border-transparent text-gray-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon size={16} className={isActive ? 'text-white' : 'text-gray-400'} />
                    <span className="truncate">{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Settings Trigger */}
          <div className="pt-3 border-t border-white/10">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="w-full p-2.5 rounded-2xl glass-ui hover:bg-white/15 text-gray-300 hover:text-white flex items-center justify-between text-xs font-semibold transition-all cursor-pointer border border-white/10 group"
            >
              <div className="flex items-center gap-2.5">
                <Settings size={16} className="text-gray-400 group-hover:rotate-90 transition-transform duration-300" />
                <span>Settings & Backup</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
                JSON
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Modals */}
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
}