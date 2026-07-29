import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { 
  Send, Square, Sparkles, BookOpen, FileText, HelpCircle, 
  Layers, Calculator, CheckCircle2, Zap, Lock, LogIn 
} from 'lucide-react';

export default function InputArea() {
  const { 
    sendMessage, 
    isGenerating, 
    stopGenerating, 
    guestQueryCount, 
    maxGuestQueries, 
    isGuestLimitReached,
    userDailyQuotaCount,
    maxUserDailyQueries,
    isUserDailyLimitReached
  } = useChat();
  const { user, setIsAuthModalOpen } = useAuth();
  const [text, setText] = useState('');
  const [selectedTool, setSelectedTool] = useState(null);
  const textareaRef = useRef(null);

  // Preset Study Tools
  const studyTools = [
    { id: 'explain', label: 'Explain', icon: BookOpen, tooltip: 'Clear concept explanation' },
    { id: 'simplify', label: 'Simplify', icon: Sparkles, tooltip: 'Beginner-friendly breakdown' },
    { id: 'summarize', label: 'Summarize', icon: FileText, tooltip: 'Key takeaway summary' },
    { id: 'notes', label: 'Generate Notes', icon: Layers, tooltip: 'Structured revision notes' },
    { id: 'quiz', label: 'Create Quiz', icon: HelpCircle, tooltip: 'Multiple choice quiz & key' },
    { id: 'step_by_step', label: 'Math Step-by-Step', icon: Calculator, tooltip: 'Detailed calculations' },
    { id: 'flashcards', label: 'Flashcards', icon: Zap, tooltip: 'Term & definition cards' },
  ];

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [text]);

  const handleSubmit = (e) => {
    e?.preventDefault();

    if (isGuestLimitReached) {
      setIsAuthModalOpen(true);
      return;
    }

    if (isUserDailyLimitReached) {
      return;
    }

    if (!text.trim() || isGenerating) return;

    sendMessage(text, selectedTool);
    setText('');
    setSelectedTool(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-4 pt-2">
      {/* Study Tool Action Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar text-xs">
        <span className="text-[11px] font-semibold text-slate-400 shrink-0 uppercase tracking-wider mr-1">
          Study Tools:
        </span>
        {studyTools.map((tool) => {
          const Icon = tool.icon;
          const isSelected = selectedTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setSelectedTool(isSelected ? null : tool.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all ${
                isSelected
                  ? 'bg-indigo-600 border-indigo-400 text-white font-medium shadow-md shadow-indigo-500/20'
                  : 'bg-slate-800/80 border-slate-700/60 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
              title={tool.tooltip}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Input Form */}
      {isGuestLimitReached ? (
        <div 
          onClick={() => setIsAuthModalOpen(true)}
          className="glass-panel rounded-2xl p-4 border border-indigo-500/40 bg-indigo-950/40 cursor-pointer hover:bg-indigo-900/40 transition flex items-center justify-between shadow-xl"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-white flex items-center gap-1.5">
                Guest Limit Reached ({maxGuestQueries}/{maxGuestQueries} Queries Used)
              </h4>
              <p className="text-xs text-slate-400">
                Sign in or create a free account to unlock <span className="text-indigo-300 font-semibold">{maxUserDailyQueries} daily cloud queries</span>!
              </p>
            </div>
          </div>
          <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shrink-0 shadow-lg shadow-indigo-500/25 flex items-center gap-1.5">
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In Now</span>
          </button>
        </div>
      ) : isUserDailyLimitReached ? (
        <div className="glass-panel rounded-2xl p-4 border border-amber-500/40 bg-amber-950/40 flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600/30 border border-amber-500/40 text-amber-300 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-white flex items-center gap-1.5">
                Daily Cloud Quota Reached ({maxUserDailyQueries}/{maxUserDailyQueries} Used Today)
              </h4>
              <p className="text-xs text-slate-400">
                Your 24-hour daily cloud query limit resets automatically tomorrow.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="relative glass-panel rounded-2xl p-2 border border-slate-700/80 shadow-2xl focus-within:border-indigo-500/60 transition-colors">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedTool
                ? `Mode [${selectedTool.toUpperCase()}]: Enter topic or question...`
                : "Ask EduAI anything about programming, STEM, academics, roadmaps..."
            }
            rows={1}
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-sm sm:text-base p-2 sm:p-3 outline-none resize-none min-h-[44px] max-h-[180px]"
          />

          {/* Bottom Actions Bar */}
          <div className="flex items-center justify-between px-2 pt-1 border-t border-slate-800/40">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              {selectedTool && (
                <span className="inline-flex items-center gap-1 text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded text-[11px] font-medium border border-indigo-500/20">
                  <CheckCircle2 className="w-3 h-3" /> Tool Active: {selectedTool}
                </span>
              )}

              {!user ? (
                <span className="inline-flex items-center gap-1 text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded text-[11px] font-medium border border-amber-500/20">
                  <Zap className="w-3 h-3 text-amber-400" /> Guest Quota: {guestQueryCount}/{maxGuestQueries} Used
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded text-[11px] font-medium border border-emerald-500/20">
                  <Zap className="w-3 h-3 text-emerald-400" /> Daily Quota: {userDailyQuotaCount}/{maxUserDailyQueries} Used Today
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isGenerating ? (
                <button
                  type="button"
                  onClick={stopGenerating}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs flex items-center gap-1.5 transition shadow-md shadow-rose-600/20"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop Generating</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className={`p-2.5 rounded-xl flex items-center justify-center transition-all ${
                    text.trim()
                      ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/25 active:scale-95'
                      : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  }`}
                  title="Send Message"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>
      )}

      <p className="text-center text-[11px] text-slate-500 mt-2">
        EduAI standard responses are generated using OpenRouter LLMs. Please verify calculations for critical assignments.
      </p>
    </div>
  );
}
