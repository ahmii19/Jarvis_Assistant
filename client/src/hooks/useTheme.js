import { useState, useEffect, useCallback } from 'react';

const useTheme = () => {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('jarvis-theme');
      return saved !== null ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('jarvis-theme', isDark ? 'dark' : 'light');
    } catch {}
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  return { isDark, toggleTheme };
};

export default useTheme;
