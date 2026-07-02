"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/context/TranslationContext";
import Translator from "@/components/Translator";
import { 
  History, 
  Trash2, 
  Copy, 
  Star, 
  ArrowRight, 
  Sparkles,
  Volume2
} from "lucide-react";
import Link from "next/link";

interface Language {
  code: string;
  name: string;
}

const DEFAULT_LANGS: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  zh: "Chinese",
  ja: "Japanese",
  it: "Italian",
  pt: "Portuguese",
  ru: "Russian",
  ar: "Arabic",
};

export default function HomePage() {
  const { history, toggleFavorite, isFavorited, deleteHistory, clearHistory, isLoaded } = useTranslation();
  const [languages, setLanguages] = useState<Language[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load languages for mapping names
  useEffect(() => {
    async function loadLangs() {
      try {
        const res = await fetch("/api/languages");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setLanguages(data);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadLangs();
  }, []);

  const getLangName = (code: string) => {
    if (code.startsWith("auto")) {
      const match = code.match(/\(([^)]+)\)/);
      const subCode = match ? match[1] : "";
      const name = languages.find((l) => l.code === subCode)?.name || DEFAULT_LANGS[subCode] || subCode;
      return `Auto Detect (${name || "Unknown"})`;
    }
    const lang = languages.find((l) => l.code === code);
    return lang ? lang.name : DEFAULT_LANGS[code] || code.toUpperCase();
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Recent translations: show first 3 items
  const recentItems = history.slice(0, 3);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Header Info */}
      <div className="flex flex-col space-y-4 text-center items-center justify-center pt-4">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-white/40 dark:bg-slate-900/50 backdrop-blur-md text-slate-700 dark:text-slate-400 text-xs font-semibold rounded-full border border-slate-200/50 dark:border-slate-800/50">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
          <span>Powered by neural translation</span>
        </div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-r from-indigo-650 via-purple-600 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">AI Language </span>
          <span className="bg-gradient-to-r from-cyan-600 to-teal-500 dark:from-cyan-400 dark:to-teal-300 bg-clip-text text-transparent">Translator</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-sm md:text-base leading-relaxed font-medium">
          Translate anything across 30+ languages with elegant precision. Fast, accurate, and beautifully simple.
        </p>
      </div>

      {/* Translator Panel */}
      <React.Suspense fallback={
        <div className="w-full flex items-center justify-center p-20 bg-white/20 dark:bg-slate-950/20 backdrop-blur-xl border border-white/10 rounded-3xl">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-500 border-t-transparent" />
        </div>
      }>
        <Translator />
      </React.Suspense>

      {/* Recent Translations Section */}
      {isLoaded && history.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-slate-200/50 dark:border-slate-800/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
              <History className="w-5 h-5 text-indigo-500" />
              <h3 className="font-bold text-lg">Recent Translations</h3>
            </div>
            <div className="flex items-center space-x-3">
              <Link 
                href="/history" 
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
              >
                <span>View Full History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={clearHistory}
                className="text-xs font-semibold text-red-500 hover:text-red-600 hover:underline flex items-center space-x-1"
              >
                <span>Clear All</span>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentItems.map((item) => {
              const isFav = isFavorited(item.sourceText, item.sourceLang.startsWith("auto") ? "auto" : item.sourceLang, item.targetLang);
              return (
                <div
                  key={item.id}
                  className="group relative flex flex-col p-5 bg-white/45 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.01]"
                >
                  {/* Language bar */}
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 dark:text-slate-500 mb-2.5">
                    <div className="flex items-center space-x-1">
                      <span>{getLangName(item.sourceLang)}</span>
                      <ArrowRight className="w-3 h-3 text-indigo-500" />
                      <span>{getLangName(item.targetLang)}</span>
                    </div>
                  </div>

                  {/* Text previews */}
                  <div className="flex-1 space-y-2">
                    <p className="text-slate-850 dark:text-slate-305 text-sm font-medium line-clamp-2 truncate-ellipsis leading-relaxed">
                      {item.sourceText}
                    </p>
                    <p className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold line-clamp-2 truncate-ellipsis leading-relaxed">
                      {item.targetText}
                    </p>
                  </div>

                  {/* Overlay Action Buttons */}
                  <div className="flex items-center justify-end space-x-1.5 mt-4 opacity-75 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleCopy(item.targetText, item.id)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                      title="Copy translation"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        toggleFavorite({
                          sourceLang: item.sourceLang.startsWith("auto") ? "auto" : item.sourceLang,
                          targetLang: item.targetLang,
                          sourceText: item.sourceText,
                          targetText: item.targetText,
                        })
                      }
                      className={`p-1.5 rounded-lg transition-colors ${
                        isFav 
                          ? "text-yellow-500 bg-yellow-500/10" 
                          : "text-slate-500 dark:text-slate-400 hover:text-yellow-500 dark:hover:text-yellow-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                      }`}
                      title={isFav ? "Unfavorite" : "Favorite"}
                    >
                      <Star className="w-3.5 h-3.5" fill={isFav ? "currentColor" : "none"} />
                    </button>
                    <button
                      onClick={() => deleteHistory(item.id)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {copiedId === item.id && (
                    <div className="absolute top-2 right-2 bg-indigo-600 text-white text-[10px] px-2 py-0.5 rounded-md font-semibold shadow-md animate-fade-in">
                      Copied
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
