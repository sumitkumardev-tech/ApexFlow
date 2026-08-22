import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { playNotificationSound } from '../utils/audio';
import { ChevronLeft, Plus, Star, Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function TodoView() {
  const { setActiveTab, todos, setTodos } = useDashboard();
  const [inputText, setInputText] = useState('');

  const addTask = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const newTask = {
      id: Date.now(),
      text: inputText.trim(),
      completed: false,
      starred: false,
    };
    setTodos([newTask, ...todos]);
    setInputText('');
  };

  const toggleComplete = (id) => {
    setTodos(
      todos.map((t) => {
        if (t.id === id) {
          const willBeCompleted = !t.completed;
          if (willBeCompleted) {
            playNotificationSound('check');
          }
          return { ...t, completed: willBeCompleted };
        }
        return t;
      })
    );
  };

  const toggleStar = (id) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t)));
  };

  const deleteTask = (id) => {
    setTodos(todos.filter((t) => t.id !== id));
  };

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="space-y-6 text-white animate-fade-in max-w-4xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('Home')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-sm transition cursor-pointer"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-2xl font-bold tracking-tight">Todo List</h2>
        <div className="text-xs text-gray-300 glass-ui px-3 py-1.5 rounded-xl">
          {completedCount} / {todos.length} Completed
        </div>
      </div>

      {/* Add Task Form */}
      <form onSubmit={addTask} className="flex gap-3">
        <input
          type="text"
          placeholder="Add a new task..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 px-4 py-3 rounded-2xl bg-black/30 border border-white/15 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 glass-ui"
        />
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 font-semibold hover:opacity-90 transition shadow-lg cursor-pointer"
        >
          <Plus size={18} /> Add Task
        </button>
      </form>

      {/* Task List */}
      <div className="space-y-3">
        {todos.length === 0 ? (
          <div className="p-12 text-center text-gray-400 glass-ui rounded-2xl">
            No tasks yet. Add one to get started!
          </div>
        ) : (
          todos.map((task) => (
            <div
              key={task.id}
              className={`flex items-center justify-between p-4 rounded-2xl glass-ui transition-all ${
                task.completed ? 'opacity-70 bg-black/20' : 'hover:bg-white/10'
              }`}
            >
              {/* Task Row Click */}
              <div
                onClick={() => toggleComplete(task.id)}
                className="flex items-center gap-3.5 flex-1 cursor-pointer select-none"
              >
                {task.completed ? (
                  <CheckCircle2 size={20} className="text-emerald-400 transition-transform scale-110" />
                ) : (
                  <Circle size={20} className="text-gray-400 hover:text-white" />
                )}
                <span className={`text-sm md:text-base ${task.completed ? 'line-through text-gray-400' : 'text-gray-100'}`}>
                  {task.text}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleStar(task.id)}
                  className={`p-2 rounded-lg transition cursor-pointer ${
                    task.starred ? 'text-amber-400' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Star size={18} fill={task.starred ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-rose-400 transition cursor-pointer"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}