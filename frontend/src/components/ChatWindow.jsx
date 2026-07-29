import React, { useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import MessageItem from './MessageItem';
import HomeState from './HomeState';
import { Menu, Settings, GraduationCap, AlertCircle, Loader2, LogIn, Cloud, User } from 'lucide-react';

export default function ChatWindow({ sidebarOpen, setSidebarOpen, onOpenSettings }) {
  const { activeSession, isGenerating, error } = useChat();
  const { settings } = useTheme();
  const { user, setIsAuthModalOpen } = useAuth();
  const messagesEndRef = useRef(null);

  const messages = activeSession ? activeSession.messages : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  return (
    <div className={`flex-1 flex flex-col h-full bg-slate-950 font-size-${settings.fontSize} relative overflow-hidden`}>
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none animate-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none animate-glow" style={{ animationDelay: '2s' }} />

      {/* Top Header Bar */}
      <header className="h-14 glass-panel border-b border-slate-800/80 px-4 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="EduAI Logo" className="w-7 h-7 object-contain drop-shadow" />
            <h2 className="font-display font-semibold text-sm sm:text-base text-slate-100 truncate max-w-[200px] sm:max-w-md">
              {activeSession ? activeSession.title : 'EduAI Chatbot'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* User Auth Status Pill */}
          {user ? (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 font-medium">
              <Cloud className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cloud Sync</span>
            </span>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-xs text-indigo-300 font-medium transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-mono text-indigo-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {settings.model.split('/')[1] || settings.model}
          </span>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Conversation Body */}
      <div className="flex-1 overflow-y-auto z-10">
        {messages.length === 0 ? (
          <HomeState />
        ) : (
          <div className="divide-y divide-transparent">
            {messages.map((msg, index) => (
              <MessageItem
                key={msg.id || index}
                message={msg}
                isLastAssistantMessage={
                  msg.role === 'assistant' && index === messages.length - 1
                }
              />
            ))}

            {/* Typing Loader when generating */}
            {isGenerating && (
              <div className="py-6 px-4 sm:px-6 bg-slate-900/40 border-y border-slate-800/40">
                <div className="max-w-4xl mx-auto flex gap-4 items-center text-slate-400 text-sm">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                  <div className="flex items-center gap-2 font-display">
                    <span className="text-indigo-300 font-medium">EduAI is thinking & analyzing concept...</span>
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div className="p-4 max-w-4xl mx-auto my-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
                <div className="flex-1">{error}</div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}
