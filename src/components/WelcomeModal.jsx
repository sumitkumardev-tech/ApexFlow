import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';

export default function WelcomeModal() {
  const { userName, setUserName } = useDashboard();
  const [inputVal, setInputVal] = useState('');

  if (userName) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setUserName(inputVal.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4">
      <div className="w-full max-w-sm p-8 rounded-3xl glass-panel text-white shadow-2xl text-center border border-white/20">
        <div className="text-4xl mb-3 animate-bounce">👋</div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome!</h2>
        <p className="text-xs text-gray-300 mt-1 mb-6">Tell us your name to personalize your dashboard.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Enter your name..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass-input text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            autoFocus
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 font-semibold text-sm hover:opacity-95 shadow-lg shadow-purple-500/25 transition active:scale-95"
          >
            Get Started
          </button>
        </form>
      </div>
    </div>
  );
}