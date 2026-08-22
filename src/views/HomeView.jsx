import { useState, useEffect, useRef } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { wallpapersList } from '../constants/wallpapers';
import ProfileModal from '../components/ProfileModal';
import { 
  CheckSquare, 
  Calendar as CalendarIcon, 
  Timer, 
  Target, 
  Quote, 
  CloudSun, 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  Palette, 
  Image as ImageIcon, 
  Sun, 
  Moon, 
  Calendar,
  Flame,
  Award,
  Headphones,
  CloudRain,
  Trees,
  Waves,
  Coffee,
  RefreshCw
} from 'lucide-react';

const initialQuotesList = [
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { quote: "Focus is a muscle. The more you protect it, the stronger it grows.", author: "James Clear" },
  { quote: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { quote: "Simplicity is the prerequisite for reliability.", author: "Edsger W. Dijkstra" }
];

const ambientTracks = [
  { id: 'rain', name: 'Rain', icon: CloudRain, src: 'https://assets.mixkit.co/active_storage/sfx/1253/1253-preview.mp3' },
  { id: 'waves', name: 'Ocean', icon: Waves, src: 'https://assets.mixkit.co/active_storage/sfx/1189/1189-preview.mp3' },
  { id: 'forest', name: 'Forest', icon: Trees, src: 'https://assets.mixkit.co/active_storage/sfx/2437/2437-preview.mp3' },
  { id: 'cafe', name: 'Cafe', icon: Coffee, src: 'https://assets.mixkit.co/active_storage/sfx/204/204-preview.mp3' },
];

export default function HomeView() {
  const { 
    setActiveTab, 
    bgImage, 
    setBgImage, 
    isDarkMode, 
    setIsDarkMode, 
    todos, 
    userName,
    userAvatar,
    pomoSeconds,
    setPomoSeconds,
    isPomoRunning,
    setIsPomoRunning,
    totalPoints,
    completedTodos
  } = useDashboard();
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [liveDate, setLiveDate] = useState(new Date());

  const [liveQuote, setLiveQuote] = useState(initialQuotesList[0]);
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [miniWeather, setMiniWeather] = useState({
    temp: 26,
    condition: 'Partly Cloudy',
    city: 'Bhopal'
  });

  const [playingTrack, setPlayingTrack] = useState(null);
  const audioRef = useRef(new Audio());

  // Clock Interval
  useEffect(() => {
    const clock = setInterval(() => setLiveDate(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  // Manual User Click Trigger for Shuffling Quote
  const handleShuffleQuote = async () => {
    setQuoteLoading(true);

    if (!navigator.onLine) {
      const rand = initialQuotesList[Math.floor(Math.random() * initialQuotesList.length)];
      setLiveQuote(rand);
      setQuoteLoading(false);
      return;
    }

    try {
      const res = await fetch('https://dummyjson.com/quotes/random').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        setLiveQuote({ quote: data.quote, author: data.author });
      } else {
        const rand = initialQuotesList[Math.floor(Math.random() * initialQuotesList.length)];
        setLiveQuote(rand);
      }
    } catch {
      const rand = initialQuotesList[Math.floor(Math.random() * initialQuotesList.length)];
      setLiveQuote(rand);
    } finally {
      setQuoteLoading(false);
    }
  };

  // Safe Mount Effect (No synchronous setState in effect body)
  useEffect(() => {
    let isMounted = true;

    async function loadInitialQuote() {
      if (!navigator.onLine) return;
      try {
        const res = await fetch('https://dummyjson.com/quotes/random').catch(() => null);
        if (res && res.ok && isMounted) {
          const data = await res.json();
          setLiveQuote({ quote: data.quote, author: data.author });
        }
      } catch {
        // Safe fail
      }
    }

    async function loadInitialWeather(lat, lon, cityName) {
      if (!navigator.onLine) return;
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`
        ).catch(() => null);

        if (res && res.ok && isMounted) {
          const data = await res.json();
          const curr = data.current;
          const desc = curr.weather_code === 0 ? 'Clear Sky' : curr.weather_code < 3 ? 'Partly Cloudy' : 'Overcast / Rain';
          setMiniWeather({
            temp: Math.round(curr.temperature_2m),
            condition: desc,
            city: cityName
          });
        }
      } catch {
        // Safe fail
      }
    }

    loadInitialQuote();

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (isMounted) {
            loadInitialWeather(pos.coords.latitude, pos.coords.longitude, 'My Location');
          }
        },
        () => {
          if (isMounted) {
            loadInitialWeather(23.25, 77.41, 'Bhopal');
          }
        },
        { timeout: 4000 }
      );
    } else {
      loadInitialWeather(23.25, 77.41, 'Bhopal');
    }

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleTrack = (track) => {
    if (playingTrack?.id === track.id) {
      audioRef.current.pause();
      setPlayingTrack(null);
    } else {
      audioRef.current.src = track.src;
      audioRef.current.loop = true;
      audioRef.current.volume = 0.4;
      audioRef.current.play().catch(() => {});
      setPlayingTrack(track);
    }
  };

  const formatPomoTime = (totalSec) => {
    const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getGreeting = () => {
    const hour = liveDate.getHours();
    if (hour >= 4 && hour < 12) return 'Good Morning';
    if (hour >= 12 && hour < 17) return 'Good Afternoon';
    if (hour >= 17 && hour < 21) return 'Good Evening';
    return 'Good Night';
  };

  const focusPercent = todos.length > 0 ? Math.round((completedTodos / todos.length) * 100) : 100;

  const quickLinks = [
    { name: 'Todo List', icon: CheckSquare, tab: 'Todo List', bg: 'bg-[#10B981]' },
    { name: 'Daily Planner', icon: CalendarIcon, tab: 'Daily Planner', bg: 'bg-[#3B82F6]' },
    { name: 'Pomodoro Timer', icon: Timer, tab: 'Pomodoro Timer', bg: 'bg-[#EF4444]' },
    { name: 'Daily Goals', icon: Target, tab: 'Daily Goals', bg: 'bg-[#F59E0B]' },
    { name: 'Motivation', icon: Quote, tab: 'Motivation', bg: 'bg-[#8B5CF6]' },
    { name: 'Weather', icon: CloudSun, tab: 'Weather', bg: 'bg-[#06B6D4]' },
  ];

  return (
    <div className={`space-y-4 ${isDarkMode ? 'text-white' : 'text-gray-900'} animate-fade-in`}>
      {/* Top Banner */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 px-1">
        <div className="flex items-center justify-between w-full xl:w-auto">
          <div>
            <h2 className="text-xl md:text-3xl font-extrabold tracking-tight">
              {getGreeting()}, {userName || 'User'}!
            </h2>
            <p className="text-[11px] md:text-xs opacity-75 mt-0.5">Let's make today productive and amazing! ✨</p>
          </div>

          <button
            onClick={() => setIsProfileOpen(true)}
            className="xl:hidden w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-lg uppercase shrink-0 border border-white/20 active:scale-95 transition cursor-pointer"
            title="Edit Profile"
          >
            {userAvatar ? (
              <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              userName ? userName.charAt(0) : 'U'
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-pill text-[11px] font-medium">
            <Calendar size={13} className="text-sky-400" />
            <span>
              {liveDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span className="opacity-40">|</span>
            <span className="font-semibold font-mono">
              {liveDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-pill text-[11px] font-medium">
            <div className="w-5 h-5 rounded-full bg-purple-600/30 border border-purple-400 flex items-center justify-center text-[9px] font-bold text-purple-300">
              ●
            </div>
            <div>
              <div className="text-[10px] opacity-60 leading-none">Today's Focus</div>
              <div className="font-bold text-purple-400 text-xs mt-0.5">{focusPercent}%</div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-pill text-[11px] font-medium">
            <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] text-white font-bold">
              ✓
            </div>
            <div>
              <div className="text-[10px] opacity-60 leading-none">Tasks Completed</div>
              <div className="font-bold text-emerald-400 text-xs mt-0.5">
                {completedTodos} / {todos.length}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-pill text-[11px] font-medium">
            <div className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-xs">
              <Flame size={12} />
            </div>
            <div>
              <div className="text-[10px] opacity-60 leading-none">Current Streak</div>
              <div className="font-bold text-orange-400 text-xs mt-0.5">1 Days</div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-pill text-[11px] font-medium">
            <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-xs">
              <Award size={12} />
            </div>
            <div>
              <div className="text-[10px] opacity-60 leading-none">Total Points</div>
              <div className="font-bold text-amber-300 text-xs mt-0.5">{totalPoints} pts</div>
            </div>
          </div>

          <button
            onClick={() => setIsProfileOpen(true)}
            className="hidden xl:flex w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-purple-600 to-indigo-600 items-center justify-center font-bold text-white text-xs shadow-md uppercase ml-1 border border-white/20 hover:scale-105 active:scale-95 transition cursor-pointer"
            title="Edit Profile"
          >
            {userAvatar ? (
              <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              userName ? userName.charAt(0) : 'U'
            )}
          </button>
        </div>
      </div>

      {/* Quick Access */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-2 px-1">Quick Access</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.tab)}
                className={`p-3 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer`}
              >
                <div className={`p-2.5 rounded-xl ${item.bg} text-white shadow-md group-hover:scale-110 transition-transform`}>
                  <Icon size={18} />
                </div>
                <span className="text-[11px] font-medium opacity-90">{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Bottom Interactive Widgets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* 1. Weather Widget */}
        <div 
          onClick={() => setActiveTab('Weather')}
          className={`p-3.5 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} flex flex-col justify-between h-[135px] cursor-pointer hover:border-white/30 transition`}
        >
          <div className="flex items-center justify-between text-[11px] font-semibold opacity-75">
            <span>Weather</span>
            <CloudSun size={15} className="text-sky-400" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono">{miniWeather.temp}°C</div>
            <div className="text-[10px] opacity-70">● {miniWeather.condition}</div>
          </div>
          <div className="text-[9px] opacity-50">{miniWeather.city}</div>
        </div>

        {/* 2. Date & Time */}
        <div className={`p-3.5 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} flex flex-col justify-between h-[135px]`}>
          <div className="flex items-center justify-between text-[11px] font-semibold opacity-75">
            <span>Date & Time</span>
            <Clock size={15} className="text-purple-400" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight font-mono">
              {liveDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className="text-[10px] opacity-70 mt-0.5">
              ● {liveDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
          </div>
          <div className="flex items-center gap-1 text-[9px] text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
          </div>
        </div>

        {/* 3. Pomodoro */}
        <div className={`p-3.5 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} flex flex-col justify-between h-[135px]`}>
          <div className="flex items-center justify-between text-[11px] font-semibold opacity-75">
            <span>Pomodoro</span>
            <Timer size={15} className="text-rose-400" />
          </div>
          <div 
            onClick={() => setActiveTab('Pomodoro Timer')}
            className="text-center font-mono text-2xl font-bold tracking-wider text-purple-300 cursor-pointer hover:scale-105 transition"
          >
            {formatPomoTime(pomoSeconds)}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setIsPomoRunning(!isPomoRunning)}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              {isPomoRunning ? <Pause size={12} /> : <Play size={12} />}
            </button>
            <button
              onClick={() => {
                setIsPomoRunning(false);
                setPomoSeconds(25 * 60);
              }}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              <RotateCcw size={12} />
            </button>
          </div>
        </div>

        {/* 4. Ambient Focus Sounds */}
        <div className={`p-3.5 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} flex flex-col justify-between h-[135px]`}>
          <div className="flex items-center justify-between text-[11px] font-semibold opacity-75">
            <span>Ambient Sounds</span>
            <Headphones size={15} className="text-emerald-400" />
          </div>
          <div className="grid grid-cols-4 gap-1.5 my-auto">
            {ambientTracks.map((track) => {
              const Icon = track.icon;
              const isSelected = playingTrack?.id === track.id;
              return (
                <button
                  key={track.id}
                  onClick={() => toggleTrack(track)}
                  title={track.name}
                  className={`p-2 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500 text-white scale-105 shadow-md shadow-emerald-500/30'
                      : 'bg-black/20 text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={14} />
                </button>
              );
            })}
          </div>
          <div className="text-[9px] text-center opacity-60">
            {playingTrack ? `Playing: ${playingTrack.name}` : 'Click icon to play'}
          </div>
        </div>

        {/* 5. Theme Switch */}
        <div className={`p-3.5 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} flex flex-col justify-between h-[135px]`}>
          <div className="flex items-center justify-between text-[11px] font-semibold opacity-75">
            <span>Theme Switch</span>
            <Palette size={15} className="text-indigo-400" />
          </div>
          <div className="flex items-center justify-center gap-2 my-auto">
            <button
              onClick={() => setIsDarkMode(false)}
              className={`p-2 rounded-xl border transition cursor-pointer ${!isDarkMode ? 'border-amber-400 bg-amber-400/20 text-amber-300' : 'border-white/10 opacity-60'}`}
            >
              <Sun size={14} />
            </button>
            <button
              onClick={() => setIsDarkMode(true)}
              className={`p-2 rounded-xl border transition cursor-pointer ${isDarkMode ? 'border-purple-400 bg-purple-400/20 text-purple-300' : 'border-white/10 opacity-60'}`}
            >
              <Moon size={14} />
            </button>
          </div>
          <div className="text-[9px] text-center opacity-50">
            {isDarkMode ? 'Dark' : 'Light'} Mode
          </div>
        </div>

        {/* 6. Dynamic Wallpapers */}
        <div className={`p-3.5 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} flex flex-col justify-between h-[135px]`}>
          <div className="flex items-center justify-between text-[11px] font-semibold opacity-75">
            <span>Wallpapers</span>
            <ImageIcon size={15} className="text-teal-400" />
          </div>
          <div className="grid grid-cols-4 gap-1 my-auto">
            {wallpapersList.map((wp) => (
              <button
                key={wp.id}
                onClick={() => setBgImage(wp.url)}
                className={`h-8 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                  bgImage === wp.url ? 'border-purple-500 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={wp.url} alt={wp.name} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="text-[9px] text-center opacity-50">Select Theme</div>
        </div>
      </div>

      {/* Dynamic Live Quote Banner */}
      <div 
        onClick={handleShuffleQuote}
        className={`p-3.5 rounded-2xl ${isDarkMode ? 'glass-ui' : 'glass-ui-light'} flex items-center justify-between px-6 cursor-pointer hover:border-purple-500/50 transition-all active:scale-[0.99] border border-white/10`}
        title="Click to shuffle daily motivation quote"
      >
        <p className="text-xs font-medium italic opacity-90 text-center flex-1">
          "{liveQuote.quote}"
        </p>
        <div className="flex items-center gap-2 ml-4 shrink-0">
          <span className="text-xs font-semibold text-purple-400">
            — {liveQuote.author}
          </span>
          <RefreshCw size={12} className={`text-gray-400 ${quoteLoading ? 'animate-spin' : ''}`} />
        </div>
      </div>

      {/* Profile Modal */}
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </div>
  );
}