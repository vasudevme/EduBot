const CHATS_STORAGE_KEY = 'eduai_chat_sessions_v1';
const SETTINGS_STORAGE_KEY = 'eduai_settings_v1';

export const getSavedSessions = () => {
  try {
    const raw = localStorage.getItem(CHATS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to parse saved chat sessions:', e);
    return [];
  }
};

export const saveSessions = (sessions) => {
  try {
    localStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed to persist chat sessions:', e);
  }
};

export const getSavedSettings = () => {
  const defaultSettings = {
    model: 'qwen/qwen3-8b:free',
    theme: 'dark',
    fontSize: 'md' // 'sm' | 'md' | 'lg'
  };

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
  } catch (e) {
    return defaultSettings;
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to persist settings:', e);
  }
};
