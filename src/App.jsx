import { DashboardProvider, useDashboard } from './context/DashboardContext';
import WelcomeModal from './components/WelcomeModal';
import Sidebar from './components/Sidebar';
import FloatingScratchpad from './components/FloatingScratchpad';

import HomeView from './views/HomeView';
import TodoView from './views/TodoView';
import PlannerView from './views/PlannerView';
import HabitsView from './views/HabitsView';
import PomodoroView from './views/PomodoroView';
import GoalsView from './views/GoalsView';
import MotivationView from './views/MotivationView';
import WeatherView from './views/WeatherView';
import AIChatView from './views/AIChatView';

function DashboardApp() {
  const { bgImage, isDarkMode, activeTab } = useDashboard();

  return (
    <div
      className={`min-h-screen w-full flex bg-cover bg-center bg-no-repeat transition-all duration-500 relative overflow-hidden ${
        isDarkMode ? 'dark' : ''
      }`}
      style={{
        backgroundImage: `url('${bgImage}')`,
      }}
    >
      <div className="absolute inset-0 bg-black/30 pointer-events-none" />

      <WelcomeModal />

      <div className="relative z-10 flex w-full h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col p-3 md:p-4 md:pr-6 overflow-y-auto pt-16 md:pt-4">
          <div className="flex-1 pb-4">
            {activeTab === 'Home' && <HomeView />}
            {activeTab === 'Todo List' && <TodoView />}
            {activeTab === 'Daily Planner' && <PlannerView />}
            {activeTab === 'Habits' && <HabitsView />}
            {activeTab === 'Pomodoro Timer' && <PomodoroView />}
            {activeTab === 'Daily Goals' && <GoalsView />}
            {activeTab === 'Motivation' && <MotivationView />}
            {activeTab === 'Weather' && <WeatherView />}
            {activeTab === 'Apex AI' && <AIChatView />}
          </div>
        </main>
      </div>

      {/* Floating Scratchpad Global Widget */}
      <FloatingScratchpad />
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <DashboardApp />
    </DashboardProvider>
  );
}