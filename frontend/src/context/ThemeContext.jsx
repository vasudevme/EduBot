import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSavedSettings, saveSettings } from '../utils/storage';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [settings, setSettingsState] = useState(() => getSavedSettings());

  useEffect(() => {
    saveSettings(settings);
    // Apply theme class to html element
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.add('light-theme');
      root.classList.remove('dark');
    } else {
      root.classList.remove('light-theme');
      root.classList.add('dark');
    }
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettingsState((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <ThemeContext.Provider value={{ settings, updateSetting }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
