import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, MessageSquare, Trash2, Edit2, Check, X, Settings, 
  Sparkles, GraduationCap, ChevronLeft, LogIn, LogOut, User, Cloud 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar({ isOpen, setIsOpen, onOpenSettings }) {
  const { 
    sessions, 
    activeSessionId, 
    setActiveSessionId, 
    createNewChat, 
    deleteSession, 
    renameSession, 
    clearAllChats,
    dbLoading
  } = useChat();
  const { settings } = useTheme();
  const { user, signOut, setIsAuthModalOpen } = useAuth();

  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleStartRename = (session, e) => {
    e.stopPropagation();
    setEditingId(session.id);
    setEditingTitle(session.title);
  };

  const handleSaveRename = (sessionId, e) => {
    e.stopPropagation();
    if (editingTitle.trim()) {
      renameSession(sessionId, editingTitle.trim());
    }
    setEditingId(null);
  };

  const handleCancelRename = (e) => {
    e.stopPropagation();
    setEditingId(null);
  };

  return (
    <>
      {/* Overlay for Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? '280px' : '0px', opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={`fixed lg:static top-0 left-0 h-full z-40 glass-panel border-r border-slate-700/50 flex flex-col overflow-hidden bg-slate-900/90 text-slate-200`}
      >
        <div className="w-[280px] flex flex-col h-full">
          {/* Header & Branding */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="EduAI Logo" className="w-9 h-9 object-contain shrink-0 drop-shadow-md" />
              <div>
                <h1 className="font-display font-bold text-lg leading-tight tracking-wide text-white flex items-center gap-1.5">
                  EduAI <Sparkles className="w-4 h-4 text-purple-400 fill-purple-400/20" />
                </h1>
                <span className="text-[11px] text-slate-400 font-medium">Educational Assistant</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>

          {/* User Account / Auth Card */}
          <div className="p-3 border-b border-slate-800/60">
            {user ? (
              <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0 pr-1">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
                      {user.email?.split('@')[0]}
                      <Cloud className="w-3 h-3 text-indigo-400 shrink-0" title="Cloud Sync Active" />
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
                  </div>
                </div>

                <button
                  onClick={signOut}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full py-2 px-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-300 text-xs font-medium flex items-center justify-between transition"
              >
                <div className="flex items-center gap-2">
                  <LogIn className="w-4 h-4" />
                  <span>Sign In for Cloud Sync</span>
                </div>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded">Free</span>
              </button>
            )}
          </div>

          {/* New Chat Button */}
          <div className="p-3">
            <button
              onClick={() => {
                createNewChat();
                if (window.innerWidth < 1024) setIsOpen(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Plus className="w-4 h-4" />
              <span>New Chat</span>
            </button>
          </div>

          {/* Chat Sessions History List */}
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
            <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 tracking-wider uppercase flex items-center justify-between">
              <span>{user ? 'Cloud History' : 'Local History'}</span>
              {dbLoading && <span className="text-[10px] text-indigo-400 animate-pulse">Syncing...</span>}
            </div>
            {sessions.length === 0 ? (
              <div className="px-4 py-8 text-center text-slate-500 text-sm">
                No chat history yet.<br />Start asking educational queries!
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {sessions.map((session) => {
                  const isActive = session.id === activeSessionId;
                  const isEditing = editingId === session.id;

                  return (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      onClick={() => {
                        setActiveSessionId(session.id);
                        if (window.innerWidth < 1024) setIsOpen(false);
                      }}
                      className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-sm transition-all ${
                        isActive
                          ? 'bg-slate-800/90 text-white border border-indigo-500/30 shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800/40 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate flex-1 min-w-0 pr-2">
                        <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                        
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename(session.id, e);
                              if (e.key === 'Escape') handleCancelRename(e);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-950 text-white px-2 py-0.5 rounded text-xs outline-none border border-indigo-500 w-full"
                            autoFocus
                          />
                        ) : (
                          <span className="truncate font-medium text-xs sm:text-sm">
                            {session.title}
                          </span>
                        )}
                      </div>

                      {/* Action buttons (Rename & Delete) */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {isEditing ? (
                          <>
                            <button
                              onClick={(e) => handleSaveRename(session.id, e)}
                              className="p-1 hover:text-emerald-400 text-slate-400 transition"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={handleCancelRename}
                              className="p-1 hover:text-rose-400 text-slate-400 transition"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={(e) => handleStartRename(session, e)}
                              className="p-1 hover:text-indigo-400 text-slate-400 transition"
                              title="Rename chat"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSession(session.id);
                              }}
                              className="p-1 hover:text-rose-400 text-slate-400 transition"
                              title="Delete chat"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {/* Footer Controls */}
          <div className="p-3 border-t border-slate-800/80 space-y-1">
            {sessions.length > 0 && (
              <button
                onClick={clearAllChats}
                className="w-full px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-lg flex items-center justify-center gap-2 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All History
              </button>
            )}
            
            <button
              onClick={onOpenSettings}
              className="w-full px-3 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Settings</span>
              </div>
              <span className="text-[10px] bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full font-mono">
                {settings.model.split('/')[1] || settings.model}
              </span>
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
