import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Sliders, LogOut, Check, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useParsing, ALGORITHM_OPTIONS } from '../context/ParsingContext';

export default function Settings() {
  const { student, logout } = useAuth();
  const { playbackSpeed, setPlaybackSpeed, selectedAlgorithm, setSelectedAlgorithm } = useParsing();

  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Title */}
      <div className="pb-2 border-b border-gray-800">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-gray-400" />
          Settings & Student Preferences
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Manage your account profile and configure default parser playback preferences.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Preferences updated successfully!</span>
        </div>
      )}

      {/* Student Profile Card */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-semibold text-sm text-gray-200 flex items-center gap-2 pb-2 border-b border-gray-800">
          <User className="w-4 h-4 text-blue-400" />
          Student Account Profile
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="text-gray-400 block mb-1">Full Name</label>
            <input
              type="text"
              readOnly
              value={student?.full_name || 'Student'}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-gray-200 font-medium focus:outline-none cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-gray-400 block mb-1">Student Code (Identification)</label>
            <input
              type="text"
              readOnly
              value={student?.student_code || 'CODE'}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-blue-400 font-mono font-bold focus:outline-none cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Visualizer Preferences */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-semibold text-sm text-gray-200 flex items-center gap-2 pb-2 border-b border-gray-800">
          <Sliders className="w-4 h-4 text-purple-400" />
          Visualizer Default Preferences
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="text-gray-400 block mb-1">Default Parsing Algorithm</label>
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-gray-200 font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {ALGORITHM_OPTIONS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-gray-400 block mb-1">Default Step Playback Speed</label>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-gray-200 font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value={1500}>0.6x (Slow - 1500ms)</option>
              <option value={1000}>1.0x (Normal - 1000ms)</option>
              <option value={500}>2.0x (Fast - 500ms)</option>
              <option value={200}>5.0x (Rapid - 200ms)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/30 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>

      {/* Account Logout Action */}
      <div className="p-4 bg-gray-900/60 border border-gray-800 rounded-xl flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-gray-200 block">Sign Out</span>
          <span className="text-[11px] text-gray-400">Terminates your current session on this machine.</span>
        </div>
        <button
          onClick={logout}
          className="px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-900/80 text-red-300 border border-red-800/80 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
