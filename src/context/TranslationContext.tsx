"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface TranslationItem {
  id: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  targetText: string;
  timestamp: number;
}

export interface Settings {
  customApiUrl: string;
  customApiKey: string;
  ttsVoice: string;
  ttsSpeed: number;
  ttsPitch: number;
  autoTranslate: boolean;
}

export interface UserProfile {
  name: string;
  role: string;
  nativeLang: string;
  joinedDate: number;
}

interface TranslationContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  history: TranslationItem[];
  favorites: TranslationItem[];
  settings: Settings;
  profile: UserProfile;
  addHistory: (sourceLang: string, targetLang: string, sourceText: string, targetText: string) => void;
  deleteHistory: (id: string) => void;
  clearHistory: () => void;
  toggleFavorite: (item: Omit<TranslationItem, "id" | "timestamp">) => void;
  isFavorited: (sourceText: string, sourceLang: string, targetLang: string) => boolean;
  updateSettings: (settings: Partial<Settings>) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  clearAllData: () => void;
  isLoaded: boolean;
}

const defaultSettings: Settings = {
  customApiUrl: "",
  customApiKey: "",
  ttsVoice: "",
  ttsSpeed: 1.0,
  ttsPitch: 1.0,
  autoTranslate: true,
};

const defaultProfile: UserProfile = {
  name: "Translator Explorer",
  role: "Language Learner",
  nativeLang: "en",
  joinedDate: Date.now(),
};

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [history, setHistory] = useState<TranslationItem[]>([]);
  const [favorites, setFavorites] = useState<TranslationItem[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("translator-theme") as "light" | "dark";
      if (storedTheme) {
        setTheme(storedTheme);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark");
      }

      const storedHighContrast = localStorage.getItem("translator-high-contrast") === "true";
      setHighContrast(storedHighContrast);

      const storedHistory = localStorage.getItem("translator-history");
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }

      const storedFavorites = localStorage.getItem("translator-favorites");
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }

      const storedSettings = localStorage.getItem("translator-settings");
      if (storedSettings) {
        setSettings({ ...defaultSettings, ...JSON.parse(storedSettings) });
      }

      const storedProfile = localStorage.getItem("translator-user-profile");
      if (storedProfile) {
        setProfile({ ...defaultProfile, ...JSON.parse(storedProfile) });
      }
    } catch (e) {
      console.error("Failed to load state from localStorage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync theme with HTML class
  useEffect(() => {
    if (!isLoaded) return;
    const root = window.document.documentElement;
    
    // Theme
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    
    // High contrast
    if (highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }

    localStorage.setItem("translator-theme", theme);
    localStorage.setItem("translator-high-contrast", String(highContrast));
  }, [theme, highContrast, isLoaded]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const toggleHighContrast = () => {
    setHighContrast((prev) => !prev);
  };

  const addHistory = (sourceLang: string, targetLang: string, sourceText: string, targetText: string) => {
    if (!sourceText.trim() || !targetText.trim()) return;

    // Avoid adding exact duplicate as the most recent item
    setHistory((prev) => {
      const isDuplicate = prev.length > 0 && 
        prev[0].sourceText.trim() === sourceText.trim() &&
        prev[0].targetText.trim() === targetText.trim() &&
        prev[0].sourceLang === sourceLang &&
        prev[0].targetLang === targetLang;

      if (isDuplicate) return prev;

      const newItem: TranslationItem = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        sourceLang,
        targetLang,
        sourceText,
        targetText,
        timestamp: Date.now(),
      };
      
      const updated = [newItem, ...prev].slice(0, 100); // Limit to 100 items
      localStorage.setItem("translator-history", JSON.stringify(updated));
      return updated;
    });
  };

  const deleteHistory = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem("translator-history", JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("translator-history");
  };

  const isFavorited = (sourceText: string, sourceLang: string, targetLang: string) => {
    return favorites.some(
      (fav) =>
        fav.sourceText.trim().toLowerCase() === sourceText.trim().toLowerCase() &&
        fav.sourceLang === sourceLang &&
        fav.targetLang === targetLang
    );
  };

  const toggleFavorite = (item: Omit<TranslationItem, "id" | "timestamp">) => {
    if (!item.sourceText.trim() || !item.targetText.trim()) return;

    setFavorites((prev) => {
      const exists = prev.some(
        (fav) =>
          fav.sourceText.trim().toLowerCase() === item.sourceText.trim().toLowerCase() &&
          fav.sourceLang === item.sourceLang &&
          fav.targetLang === item.targetLang
      );

      let updated;
      if (exists) {
        updated = prev.filter(
          (fav) =>
            !(
              fav.sourceText.trim().toLowerCase() === item.sourceText.trim().toLowerCase() &&
              fav.sourceLang === item.sourceLang &&
              fav.targetLang === item.targetLang
            )
        );
      } else {
        const newItem: TranslationItem = {
          id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
          ...item,
          timestamp: Date.now(),
        };
        updated = [newItem, ...prev];
      }
      localStorage.setItem("translator-favorites", JSON.stringify(updated));
      return updated;
    });
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem("translator-settings", JSON.stringify(updated));
      return updated;
    });
  };

  const updateProfile = (newProfile: Partial<UserProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...newProfile };
      localStorage.setItem("translator-user-profile", JSON.stringify(updated));
      return updated;
    });
  };

  const clearAllData = () => {
    setHistory([]);
    setFavorites([]);
    setSettings(defaultSettings);
    setProfile(defaultProfile);
    localStorage.removeItem("translator-history");
    localStorage.removeItem("translator-favorites");
    localStorage.removeItem("translator-settings");
    localStorage.removeItem("translator-user-profile");
  };

  return (
    <TranslationContext.Provider
      value={{
        theme,
        toggleTheme,
        highContrast,
        toggleHighContrast,
        history,
        favorites,
        settings,
        profile,
        addHistory,
        deleteHistory,
        clearHistory,
        toggleFavorite,
        isFavorited,
        updateSettings,
        updateProfile,
        clearAllData,
        isLoaded,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return context;
};
