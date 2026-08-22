import { useState, useRef } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  X, 
  Settings, 
  Download, 
  Upload, 
  RotateCcw, 
  Check, 
  AlertTriangle, 
  Volume2, 
  VolumeX, 
  Moon, 
  Sun, 
  ShieldCheck, 
  FileJson
} from 'lucide-react';

export default function SettingsModal({ isOpen, onClose }) {
  const { 
    isDarkMode, 
    setIsDarkMode, 
    soundEnabled, 
    setSoundEnabled, 
    exportBackupData, 
    importBackupData, 
    resetAllData,
    todos,
    goals,
    habits
  } = useDashboard();

  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await importBackupData(file);
      setImportStatus({ type: 'success', msg: res.message || 'Data restored successfully!' });
      setTimeout(() => setImportStatus(null), 3000);
    } catch (err) {
      setImportStatus({ type: 'error', msg: err.message || 'Failed to import JSON data.' });
      setTimeout(() => setImportStatus(null), 4000);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleResetConfirm = () => {
    if (window.confirm('Are you sure you want to reset all ApexFlow data? This will clear todos, planner, notes and habits.')) {
      resetAllData();
      setImportStatus({ type: 'success', msg: 'Factory settings restored!' });
      setTimeout(() => {
        setImportStatus(null);
        onClose();
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md px-4 animate-fade-in">
      <div className="w-full max-w-lg p-6 md:p-8 rounded-3xl glass-ui text-white shadow-2xl relative border border-white/20 max-h-[90vh] overflow-y-auto scrollbar-none">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2.5 mb-5">
          <div className="p-2 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-400/30">
            <Settings size={18} />
          </div>
          <div>
            <h3 className="text-lg font-bold">Preferences & System Settings</h3>
            <p className="text-[11px] text-gray-400">Configure theme, sounds, and manage data backups</p>
          </div>
        </div>

        {/* Status Toast Alert */}
        {importStatus && (
          <div
            className={`p-3 rounded-2xl mb-4 text-xs font-semibold flex items-center gap-2 border animate-fade-in ${
              importStatus.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
            }`}
          >
            {importStatus.type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
            <span>{importStatus.msg}</span>
          </div>
        )}

        <div className="space-y-4 text-xs">
          {/* General Preferences Section */}
          <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
              <ShieldCheck size={14} /> General Preferences
            </h4>

            {/* Theme Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-white">Theme Mode</div>
                <div className="text-[10px] text-gray-400">Switch dark or light ambient mode</div>
              </div>
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-xl glass-ui hover:bg-white/15 transition cursor-pointer flex items-center gap-1.5"
              >
                {isDarkMode ? <Moon size={14} className="text-purple-400" /> : <Sun size={14} className="text-amber-400" />}
                <span className="font-semibold">{isDarkMode ? 'Dark' : 'Light'}</span>
              </button>
            </div>

            {/* Audio Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              <div>
                <div className="font-semibold text-white">Audio & Sound FX</div>
                <div className="text-[10px] text-gray-400">Play chime on Pomodoro and task completion</div>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 border ${
                  soundEnabled 
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300' 
                    : 'glass-ui text-gray-400 border-white/10'
                }`}
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span className="font-semibold">{soundEnabled ? 'Enabled' : 'Muted'}</span>
              </button>
            </div>
          </div>

          {/* Backup & Restore Data Section */}
          <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-[11px] uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <FileJson size={14} /> JSON Data Backup & Sync
              </h4>
              <span className="text-[10px] text-gray-400 font-mono">
                {todos?.length || 0} Todos • {goals?.length || 0} Goals • {habits?.length || 0} Habits
              </span>
            </div>

            <p className="text-[11px] text-gray-300 leading-relaxed">
              Export your entire productivity suite into a portable JSON backup file or restore from an existing file.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={exportBackupData}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 font-bold hover:opacity-90 transition flex items-center justify-center gap-1.5 shadow-lg shadow-sky-600/30 cursor-pointer text-xs"
              >
                <Download size={14} /> Export Backup (.json)
              </button>

              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json,application/json"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold transition flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                >
                  <Upload size={14} /> Restore / Import
                </button>
              </div>
            </div>
          </div>

          {/* Factory Reset Danger Zone */}
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
            <div>
              <div className="font-bold text-rose-300 text-xs">Reset All Workspace Data</div>
              <div className="text-[10px] text-gray-400">Clear local storage and reset all defaults</div>
            </div>
            <button
              onClick={handleResetConfirm}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] transition cursor-pointer flex items-center gap-1 shrink-0 shadow-md shadow-rose-600/20"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}