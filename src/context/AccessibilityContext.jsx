import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGE_OPTIONS } from '../data/communicationOptions';

const AccessibilityContext = createContext(null);

const FONT_SIZE_PX = {
  small: '14px',
  normal: '16px',
  large: '18.5px',
  xlarge: '21px',
};

function getInitialReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function AccessibilityProvider({ children }) {
  const [fontSize, setFontSize] = useState('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(getInitialReducedMotion);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = FONT_SIZE_PX[fontSize] || FONT_SIZE_PX.normal;

    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    if (reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    root.lang = language;
  }, [fontSize, highContrast, reducedMotion, language]);

  const speechLocale = useMemo(() => {
    const match = LANGUAGE_OPTIONS.find((item) => item.code === language);
    return match ? match.speechLocale : 'en-IN';
  }, [language]);

  const resetSettings = () => {
    setFontSize('normal');
    setHighContrast(false);
    setReducedMotion(getInitialReducedMotion());
    setTtsEnabled(true);
    setLanguage('en');
  };

  const value = useMemo(
    () => ({
      fontSize,
      setFontSize,
      highContrast,
      setHighContrast,
      reducedMotion,
      setReducedMotion,
      ttsEnabled,
      setTtsEnabled,
      language,
      setLanguage,
      speechLocale,
      resetSettings,
    }),
    [fontSize, highContrast, reducedMotion, ttsEnabled, language, speechLocale]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}
