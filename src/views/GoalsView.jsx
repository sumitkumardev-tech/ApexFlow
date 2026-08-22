import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { ChevronLeft, Plus, CheckCircle2, Circle, Trash2 } from 'lucide-react';

export default function GoalsView() {
  const { setActiveTab } = useDashboard();
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('dash_goals');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Complete 3 hours of work on main project', completed: true },
      { id: 2, text: 'Push today’s work on GitHub with a meaningful commit message', completed: false },
      { id: 3, text: 'Avoid unnecessary scrolling during work', completed: false }
    ];
  });
  const [inputGoal, setInputGoal] = useState('');

  useEffect(() => {
    localStorage.setItem('dash_goals', JSON.stringify(goals));
  }, [goals]);

  const addGoal = (e) => {
    e.preventDefault();
    if (!inputGoal.trim()) return;
    setGoals([...goals, { id: Date.now(), text: inputGoal.trim(), completed: false }]);
    setInputGoal('');
  };

  const toggleGoal = (id) => {
    setGoals(goals.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const deleteGoal = (id) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const completedCount = goals.filter(g => g.completed).length;

  return (
    <div className="space-y-6 text-white animate-fade-in max-w-4xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('Home')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-card hover:bg-white/15 text-sm transition"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-2xl font-bold tracking-tight">Daily Goals</h2>
        <div className="text-xs text-gray-300 glass-card px-3 py-1.5 rounded-xl font-medium">
          {completedCount} / {goals.length} Completed
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-black/20 h-2.5 rounded-full overflow-hidden border border-white/10">
        <div 
          className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full transition-all duration-300"
          style={{ width: `${goals.length ? (completedCount / goals.length) * 100 : 0}%` }}
        />
      </div>

      {/* Add Form */}
      <form onSubmit={addGoal} className="flex gap-3">
        <input
          type="text"
          placeholder="Add a new goal for today..."
          value={inputGoal}
          onChange={(e) => setInputGoal(e.target.value)}
          className="flex-1 px-4 py-3 rounded-2xl bg-black/30 border border-white/15 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 glass-card"
        />
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 font-semibold hover:opacity-90 transition shadow-lg"
        >
          <Plus size={18} /> Add Goal
        </button>
      </form>

      {/* Goals List */}
      <div className="space-y-3">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className={`flex items-center justify-between p-4 rounded-2xl glass-card transition-all ${
              goal.completed ? 'opacity-70 bg-black/20' : 'hover:bg-white/10'
            }`}
          >
            <div 
              onClick={() => toggleGoal(goal.id)}
              className="flex items-center gap-3.5 flex-1 cursor-pointer"
            >
              {goal.completed ? (
                <CheckCircle2 size={20} className="text-emerald-400" />
              ) : (
                <Circle size={20} className="text-gray-400 hover:text-white" />
              )}
              <span className={`text-sm md:text-base ${goal.completed ? 'line-through text-gray-400' : 'text-gray-100'}`}>
                {goal.text}
              </span>
            </div>
            <button
              onClick={() => deleteGoal(goal.id)}
              className="p-2 rounded-lg text-gray-400 hover:text-rose-400 transition"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}