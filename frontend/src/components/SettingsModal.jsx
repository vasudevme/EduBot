import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useChat } from '../context/ChatContext';
import { fetchModels, checkBackendHealth } from '../services/api';
import { X, Cpu, Moon, Sun, Type, Trash2, CheckCircle, AlertCircle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SettingsModal({ isOpen, onClose }) {
  const { settings, updateSetting } = useTheme();
  const { clearAllChats } = useChat();

  const [availableModels, setAvailableModels] = useState([]);
  const [healthStatus, setHealthStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      Promise.all([fetchModels(), checkBackendHealth()])
        .then(([modelsRes, healthRes]) => {
          setAvailableModels(modelsRes.models || []);
          setHealthStatus(healthRes);
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h2 className="font-display text-lg font-bold flex items-center gap-2 text-white">
              <Cpu className="w-5 h-5 text-indigo-400" />
              Settings & Configurations
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Backend & API Status Banner */}
            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="text-xs font-semibold text-white">FastAPI + OpenRouter Connection</div>
                  <div className="text-[11px] text-slate-400">
                    {healthStatus?.status === 'healthy' 
                      ? 'Backend online & key active' 
                      : 'Connecting to FastAPI backend...'}
                  </div>
                </div>
              </div>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>

            {/* Model Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                OpenRouter AI Model
              </label>
              {loading ? (
                <div className="text-xs text-slate-500 py-2">Loading available models...</div>
              ) : (
                <div className="space-y-2">
                  {availableModels.map((m) => {
                    const isSelected = settings.model === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={() => updateSetting('model', m.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition flex items-start justify-between ${
                          isSelected
                            ? 'bg-indigo-600/15 border-indigo-500 text-white'
                            : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="space-y-1 pr-2">
                          <div className="font-semibold text-sm flex items-center gap-2">
                            {m.name}
                            {m.is_free && (
                              <span className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] px-1.5 py-0.2 rounded font-medium">
                                FREE
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">{m.description}</p>
                        </div>
                        {isSelected && <CheckCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Interface Theme
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateSetting('theme', 'dark')}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition ${
                    settings.theme === 'dark'
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>Dark Theme</span>
                </button>

                <button
                  type="button"
                  onClick={() => updateSetting('theme', 'light')}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition ${
                    settings.theme === 'light'
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>Light Theme</span>
                </button>
              </div>
            </div>

            {/* Font Size Adjuster */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Reading Font Size
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'sm', label: 'Small' },
                  { id: 'md', label: 'Medium' },
                  { id: 'lg', label: 'Large' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateSetting('fontSize', f.id)}
                    className={`py-2 rounded-xl border text-xs font-medium transition ${
                      settings.fontSize === f.id
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear Storage */}
            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Are you sure you want to clear all chat sessions?')) {
                    clearAllChats();
                    onClose();
                  }
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-medium text-xs flex items-center justify-center gap-2 transition"
              >
                <Trash2 className="w-4 h-4" />
                Clear Saved Local History
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
