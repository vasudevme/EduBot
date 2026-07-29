import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { getSavedSessions, saveSessions } from '../utils/storage';
import { sendChatMessage } from '../services/api';
import { useTheme } from './ThemeContext';
import { useAuth } from './AuthContext';
import { supabase } from '../services/supabase';

const ChatContext = createContext();

const MAX_GUEST_QUERIES = 5;
const MAX_USER_DAILY_QUERIES = 25;

const getGuestQueryCount = () => {
  try {
    const val = localStorage.getItem('eduai_guest_query_count');
    return val ? parseInt(val, 10) : 0;
  } catch (e) {
    return 0;
  }
};

const incrementGuestQueryCount = () => {
  try {
    const current = getGuestQueryCount();
    localStorage.setItem('eduai_guest_query_count', (current + 1).toString());
    return current + 1;
  } catch (e) {
    return 1;
  }
};

const getUserDailyQuota = (userId) => {
  if (!userId) return { count: 0, resetTime: null };
  const key = `eduai_quota_${userId}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { count: 0, resetTime: Date.now() + 24 * 60 * 60 * 1000 };
    const parsed = JSON.parse(raw);
    if (Date.now() > parsed.resetTime) {
      // 24 hours passed, reset count
      const fresh = { count: 0, resetTime: Date.now() + 24 * 60 * 60 * 1000 };
      localStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    }
    return parsed;
  } catch (e) {
    return { count: 0, resetTime: Date.now() + 24 * 60 * 60 * 1000 };
  }
};

const incrementUserDailyQuota = (userId) => {
  if (!userId) return;
  const key = `eduai_quota_${userId}`;
  const current = getUserDailyQuota(userId);
  const updated = { ...current, count: current.count + 1 };
  try {
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (e) {}
  return updated;
};

export const ChatProvider = ({ children }) => {
  const { settings } = useTheme();
  const { user } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [dbLoading, setDbLoading] = useState(false);
  const abortControllerRef = useRef(null);

  // Load Sessions: From Supabase DB if user is logged in, else from LocalStorage
  useEffect(() => {
    let isMounted = true;

    async function loadSessions() {
      if (user) {
        setDbLoading(true);
        try {
          // Fetch user's chat_sessions and nested messages from Supabase
          const { data: dbSessions, error: dbError } = await supabase
            .from('chat_sessions')
            .select('id, title, created_at, updated_at, messages(*)')
            .order('updated_at', { ascending: false });

          if (dbError) throw dbError;

          if (isMounted && dbSessions) {
            const formatted = dbSessions.map((s) => ({
              id: s.id,
              title: s.title,
              createdAt: s.created_at,
              updatedAt: s.updated_at,
              messages: (s.messages || []).sort(
                (a, b) => new Date(a.created_at) - new Date(b.created_at)
              )
            }));

            setSessions(formatted);
            if (formatted.length > 0) {
              setActiveSessionId(formatted[0].id);
            } else {
              setActiveSessionId(null);
            }
          }
        } catch (err) {
          console.error('Failed to load sessions from Supabase DB:', err);
          setError('Could not sync chat history with Supabase cloud database.');
        } finally {
          if (isMounted) setDbLoading(false);
        }
      } else {
        // Guest mode: load from LocalStorage
        const local = getSavedSessions();
        setSessions(local);
        if (local.length > 0) {
          setActiveSessionId(local[0].id);
        } else {
          setActiveSessionId(null);
        }
      }
    }

    loadSessions();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Persist LocalStorage for Guest Mode
  useEffect(() => {
    if (!user) {
      saveSessions(sessions);
    }
  }, [sessions, user]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  // Create New Chat Session
  const createNewChat = async () => {
    const newTitle = 'New Chat';
    const timestamp = new Date().toISOString();

    if (user) {
      try {
        const { data, error: dbErr } = await supabase
          .from('chat_sessions')
          .insert({
            user_id: user.id,
            title: newTitle,
            created_at: timestamp,
            updated_at: timestamp
          })
          .select()
          .single();

        if (dbErr) throw dbErr;

        const newSession = {
          id: data.id,
          title: data.title,
          messages: [],
          createdAt: data.created_at,
          updatedAt: data.updated_at
        };

        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        setError(null);
        return newSession.id;
      } catch (err) {
        console.error('Error creating chat session in Supabase:', err);
        setError('Failed to create new cloud chat session.');
      }
    }

    // Guest fallback
    const newSession = {
      id: 'session_' + Date.now(),
      title: newTitle,
      messages: [],
      createdAt: timestamp,
      updatedAt: timestamp
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setError(null);
    return newSession.id;
  };

  // Delete session
  const deleteSession = async (sessionId) => {
    if (user) {
      try {
        await supabase.from('chat_sessions').delete().eq('id', sessionId);
      } catch (err) {
        console.error('Error deleting session from Supabase:', err);
      }
    }

    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      if (activeSessionId === sessionId) {
        setActiveSessionId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  // Rename session
  const renameSession = async (sessionId, newTitle) => {
    if (user) {
      try {
        await supabase
          .from('chat_sessions')
          .update({ title: newTitle, updated_at: new Date().toISOString() })
          .eq('id', sessionId);
      } catch (err) {
        console.error('Error updating title in Supabase:', err);
      }
    }

    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, title: newTitle } : s))
    );
  };

  // Clear all chats
  const clearAllChats = async () => {
    if (user) {
      try {
        await supabase.from('chat_sessions').delete().eq('user_id', user.id);
      } catch (err) {
        console.error('Error clearing sessions in Supabase:', err);
      }
    }
    setSessions([]);
    setActiveSessionId(null);
    setError(null);
  };

  // Stop Generation
  const stopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
  };

  // Send Message
  const sendMessage = async (messageText, studyTool = null) => {
    if (!messageText || !messageText.trim() || isGenerating) return;

    // 1. Enforce limit for guest users (5 queries max)
    if (!user) {
      const guestCount = getGuestQueryCount();
      if (guestCount >= MAX_GUEST_QUERIES) {
        setError(`🔒 Guest query limit reached (${MAX_GUEST_QUERIES}/${MAX_GUEST_QUERIES}). Please sign in to continue asking questions!`);
        setIsAuthModalOpen(true);
        return;
      }
    }

    // 2. Enforce daily limit for signed-in users (25 queries / 24 hours)
    if (user) {
      const userQuota = getUserDailyQuota(user.id);
      if (userQuota.count >= MAX_USER_DAILY_QUERIES) {
        setError(`🔒 Daily cloud quota reached (${MAX_USER_DAILY_QUERIES}/${MAX_USER_DAILY_QUERIES} Used Today). Your quota resets in 24 hours!`);
        return;
      }
    }

    setError(null);
    let targetSessionId = activeSessionId;

    // Auto-create session if none active
    if (!targetSessionId) {
      targetSessionId = await createNewChat();
    }

    const currentSession = sessions.find((s) => s.id === targetSessionId);
    const existingMessages = currentSession ? currentSession.messages : [];

    const userMsgTimestamp = new Date().toISOString();

    const userMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: messageText.trim(),
      timestamp: userMsgTimestamp
    };

    const updatedTitle =
      existingMessages.length === 0
        ? messageText.trim().slice(0, 30) + (messageText.length > 30 ? '...' : '')
        : currentSession?.title || 'New Chat';

    // Insert user message locally
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === targetSessionId) {
          return {
            ...s,
            title: updatedTitle,
            messages: [...s.messages, userMessage],
            updatedAt: userMsgTimestamp
          };
        }
        return s;
      })
    );

    if (!user) {
      incrementGuestQueryCount();
    } else {
      incrementUserDailyQuota(user.id);
    }

    // Insert user message into Supabase DB if logged in
    if (user && targetSessionId) {
      try {
        await supabase.from('messages').insert({
          session_id: targetSessionId,
          user_id: user.id,
          role: 'user',
          content: messageText.trim()
        });

        if (existingMessages.length === 0) {
          await supabase
            .from('chat_sessions')
            .update({ title: updatedTitle, updated_at: userMsgTimestamp })
            .eq('id', targetSessionId);
        }
      } catch (err) {
        console.error('Failed to write user message to Supabase DB:', err);
      }
    }

    setIsGenerating(true);
    abortControllerRef.current = new AbortController();

    try {
      const historyPayload = existingMessages.map((m) => ({
        role: m.role,
        content: m.content
      }));

      const responseData = await sendChatMessage(
        {
          message: messageText.trim(),
          history: historyPayload,
          model: settings.model,
          study_tool: studyTool
        },
        abortControllerRef.current.signal
      );

      const assistantMsgTimestamp = new Date().toISOString();

      const assistantMessage = {
        id: 'msg_' + (Date.now() + 1),
        role: 'assistant',
        content: responseData.response,
        model_used: responseData.model_used,
        educational: responseData.educational,
        timestamp: assistantMsgTimestamp
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === targetSessionId) {
            return {
              ...s,
              messages: [...s.messages, assistantMessage],
              updatedAt: assistantMsgTimestamp
            };
          }
          return s;
        })
      );

      // Insert assistant response into Supabase DB if logged in
      if (user && targetSessionId) {
        try {
          await supabase.from('messages').insert({
            session_id: targetSessionId,
            user_id: user.id,
            role: 'assistant',
            content: responseData.response,
            model_used: responseData.model_used,
            educational: responseData.educational
          });
        } catch (err) {
          console.error('Failed to write assistant response to Supabase DB:', err);
        }
      }
    } catch (err) {
      if (err.name !== 'CanceledError' && err.message !== 'Request cancelled by user') {
        setError(err.message || 'An error occurred while generating response.');
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  // Regenerate Response
  const regenerateResponse = async () => {
    if (!activeSession || activeSession.messages.length === 0 || isGenerating) return;

    const msgs = [...activeSession.messages];
    let lastUserIndex = -1;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'user') {
        lastUserIndex = i;
        break;
      }
    }

    if (lastUserIndex === -1) return;

    const lastUserMessage = msgs[lastUserIndex];
    const trimmedMessages = msgs.slice(0, lastUserIndex + 1);

    setSessions((prev) =>
      prev.map((s) => (s.id === activeSessionId ? { ...s, messages: trimmedMessages } : s))
    );

    setIsGenerating(true);
    abortControllerRef.current = new AbortController();

    try {
      const historyPayload = trimmedMessages.slice(0, -1).map((m) => ({
        role: m.role,
        content: m.content
      }));

      const responseData = await sendChatMessage(
        {
          message: lastUserMessage.content,
          history: historyPayload,
          model: settings.model
        },
        abortControllerRef.current.signal
      );

      const assistantMessage = {
        id: 'msg_' + (Date.now() + 1),
        role: 'assistant',
        content: responseData.response,
        model_used: responseData.model_used,
        educational: responseData.educational,
        timestamp: new Date().toISOString()
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, messages: [...s.messages, assistantMessage], updatedAt: new Date().toISOString() }
            : s
        )
      );

      if (user && activeSessionId) {
        try {
          await supabase.from('messages').insert({
            session_id: activeSessionId,
            user_id: user.id,
            role: 'assistant',
            content: responseData.response,
            model_used: responseData.model_used,
            educational: responseData.educational
          });
        } catch (err) {
          console.error('Failed to save regenerated response to Supabase:', err);
        }
      }
    } catch (err) {
      if (err.name !== 'CanceledError') {
        setError(err.message || 'Failed to regenerate response.');
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const guestQueryCount = !user ? getGuestQueryCount() : 0;
  const isGuestLimitReached = !user && guestQueryCount >= MAX_GUEST_QUERIES;

  const userDailyQuota = user ? getUserDailyQuota(user.id) : { count: 0 };
  const userDailyQuotaCount = userDailyQuota.count;
  const isUserDailyLimitReached = user && userDailyQuotaCount >= MAX_USER_DAILY_QUERIES;

  return (
    <ChatContext.Provider
      value={{
        sessions,
        activeSession,
        activeSessionId,
        setActiveSessionId,
        isGenerating,
        dbLoading,
        error,
        guestQueryCount,
        maxGuestQueries: MAX_GUEST_QUERIES,
        isGuestLimitReached,
        userDailyQuotaCount,
        maxUserDailyQueries: MAX_USER_DAILY_QUERIES,
        isUserDailyLimitReached,
        createNewChat,
        deleteSession,
        renameSession,
        clearAllChats,
        sendMessage,
        regenerateResponse,
        stopGenerating
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
