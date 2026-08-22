import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  X, 
  User, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  Target, 
  Camera, 
  Check, 
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

export default function ProfileModal({ isOpen, onClose }) {
  const { 
    userName, 
    setUserName, 
    userBio, 
    setUserBio, 
    userAvatar, 
    setUserAvatar,
    totalPoints,
    completedTodos,
    completedGoals,
    todos,
    goals
  } = useDashboard();

  const [nameInput, setNameInput] = useState(userName || '');
  const [bioInput, setBioInput] = useState(userBio || '');
  const [avatarInput, setAvatarInput] = useState(userAvatar || '');
  const [savedToast, setSavedToast] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (nameInput.trim()) setUserName(nameInput.trim());
    setUserBio(bioInput.trim());
    setUserAvatar(avatarInput.trim());
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 600);
  };

  const getRankTitle = () => {
    if (totalPoints >= 100) return 'Elite Strategist 🏆';
    if (totalPoints >= 50) return 'Focus Master ⚡';
    if (totalPoints >= 25) return 'Productive Builder 🚀';
    return 'Novice Achiever 🌱';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md px-4 animate-fade-in">
      <div className="w-full max-w-lg p-6 md:p-8 rounded-3xl glass-ui text-white shadow-2xl relative border border-white/20">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-400/30">
            <User size={18} />
          </div>
          <div>
            <h3 className="text-lg font-bold">User Profile & Identity</h3>
            <p className="text-[11px] text-purple-300 font-medium flex items-center gap-1">
              <Sparkles size={12} className="text-amber-400" /> Manage your avatar, rank & stats
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center gap-4 mb-5">
          <div className="relative shrink-0">
            {avatarInput.trim() ? (
              <img
                src={avatarInput}
                alt="Avatar"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-purple-400 shadow-lg"
                onError={() => setAvatarInput('')}
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-black text-2xl text-white shadow-lg border-2 border-purple-400 uppercase">
                {nameInput ? nameInput.charAt(0) : 'U'}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-black" title="Online" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h4 className="font-extrabold text-base truncate">{nameInput || 'Anonymous User'}</h4>
              <ShieldCheck size={16} className="text-sky-400 shrink-0" />
            </div>
            <p className="text-xs text-purple-300 font-semibold">{getRankTitle()}</p>
            <p className="text-[11px] text-gray-400 truncate mt-0.5">{bioInput || 'No tagline set'}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-5 text-center">
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center justify-center gap-1 text-[10px] text-amber-400 font-bold mb-0.5">
              <Award size={12} /> Total Score
            </div>
            <div className="text-base font-black font-mono text-white">{totalPoints} <span className="text-[10px] text-gray-400 font-normal">pts</span></div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center justify-center gap-1 text-[10px] text-emerald-400 font-bold mb-0.5">
              <CheckCircle2 size={12} /> Todos Done
            </div>
            <div className="text-base font-black font-mono text-white">{completedTodos} / {todos.length}</div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center justify-center gap-1 text-[10px] text-orange-400 font-bold mb-0.5">
              <Target size={12} /> Goals Met
            </div>
            <div className="text-base font-black font-mono text-white">{completedGoals} / {goals.length}</div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div>
            <label className="text-gray-300 font-semibold mb-1 block">Full Name</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name..."
              className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-xs"
              required
            />
          </div>

          <div>
            <label className="text-gray-300 font-semibold mb-1 block">Tagline / Bio</label>
            <input
              type="text"
              value={bioInput}
              onChange={(e) => setBioInput(e.target.value)}
              placeholder="e.g., Full-Stack Developer"
              className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-xs"
            />
          </div>

          <div>
            <label className="text-gray-300 font-semibold mb-1 flex items-center gap-1">
              <Camera size={13} className="text-sky-400" /> Custom Avatar Image URL (Optional)
            </label>
            <input
              type="url"
              value={avatarInput}
              onChange={(e) => setAvatarInput(e.target.value)}
              placeholder="Paste direct profile image link..."
              className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-xs"
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setNameInput('Sumit');
                setBioInput('Focus Master & Builder');
                setAvatarInput('');
              }}
              className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-white transition cursor-pointer"
            >
              <RotateCcw size={12} /> Default
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-xl glass-ui hover:bg-white/10 text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-xs font-bold hover:opacity-90 transition flex items-center gap-1.5 shadow-lg shadow-purple-600/30 cursor-pointer"
              >
                {savedToast ? <><Check size={13} /> Updated!</> : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}