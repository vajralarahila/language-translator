"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/context/TranslationContext";
import { 
  Search, 
  Trash2, 
  Copy, 
  Star, 
  Volume2, 
  VolumeX, 
  ArrowRight,
  ExternalLink,
  Clock,
  Sparkles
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

export default function HistoryPage() {
  const { 
    history, 
    toggleFavorite, 
    isFavorited, 
    deleteHistory, 
    clearHistory, 
    settings,
    isLoaded 
  } = useTranslation();

  const [searchQuery, setSearchQuery] = useState("");
  const [languages, setLanguages] = useState<Language[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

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

  const handleSpeak = (text: string, id: string, langCode: string) => {
    const synth = window.speechSynthesis;
    if (!synth) return;

    if (speakingId === id) {
      synth.cancel();
      setSpeakingId(null);
      return;
    }

    synth.cancel();
    setSpeakingId(null);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = settings.ttsSpeed;
    utterance.pitch = settings.ttsPitch;

    if (settings.ttsVoice) {
      const voices = synth.getVoices();
      const selectedVoice = voices.find((v) => v.name === settings.ttsVoice);
      if (selectedVoice) utterance.voice = selectedVoice;
    } else {
      const voices = synth.getVoices();
      const langVoice = voices.find((v) => v.lang.startsWith(langCode));
      if (langVoice) utterance.voice = langVoice;
    }

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    synth.speak(utterance);
  };

  // Cleanup speak on exit
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  // Filter history
  const filteredHistory = history.filter(
    (item) =>
      item.sourceText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.targetText.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent">
            Translation History
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            View, search, or restore your past language translations.
          </p>
        </div>
        {isLoaded && history.length > 0 && (
          <button
            onClick={clearHistory}
            className="self-start sm:self-auto px-4 py-2 bg-red-500/10 dark:bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white dark:hover:bg-red-600 rounded-xl text-sm font-semibold border border-red-500/20 transition-all duration-300 cursor-pointer"
          >
            Clear History
          </button>
        )}
      </div>

      {/* Main content */}
      {!isLoaded ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent" />
        </div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center p-16 bg-white/30 dark:bg-slate-950/20 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl space-y-4">
          <Clock className="w-12 h-12 text-slate-400" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">No History Yet</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm">
            Your translations will be saved here dynamically. Start translating on the home dashboard!
          </p>
          <Link
            href="/"
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Go to Translator
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Search filter bar */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search translation history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-2xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all placeholder-slate-400"
            />
          </div>

          {filteredHistory.length === 0 ? (
            <div className="p-12 text-center text-slate-400 dark:text-slate-500">
              No results matching "{searchQuery}"
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredHistory.map((item) => {
                const cleanSrcLang = item.sourceLang.startsWith("auto") ? "auto" : item.sourceLang;
                const isFav = isFavorited(item.sourceText, cleanSrcLang, item.targetLang);
                return (
                  <div
                    key={item.id}
                    className="relative flex flex-col p-5 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    {/* Header: Lang and Timestamp */}
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400 dark:text-slate-500 mb-3 border-b border-slate-100/50 dark:border-slate-900/50 pb-2">
                      <div className="flex items-center space-x-1.5">
                        <span>{getLangName(item.sourceLang)}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{getLangName(item.targetLang)}</span>
                      </div>
                      <span className="font-mono font-medium">
                        {new Date(item.timestamp).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-2 mb-4">
                      <p className="text-slate-800 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                        {item.sourceText}
                      </p>
                      <p className="text-indigo-600 dark:text-indigo-400 text-sm leading-relaxed whitespace-pre-wrap font-semibold">
                        {item.targetText}
                      </p>
                    </div>

                    {/* Footer buttons */}
                    <div className="flex items-center justify-between">
                      {/* Left: Restore link */}
                      <Link
                        href={`/?q=${encodeURIComponent(item.sourceText)}&source=${cleanSrcLang}&target=${item.targetLang}`}
                        className="inline-flex items-center space-x-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                        title="Restore inside translator"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Restore</span>
                      </Link>

                      {/* Right: Actions */}
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleCopy(item.targetText, item.id)}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                          title="Copy translation"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleSpeak(item.targetText, item.id, item.targetLang)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            speakingId === item.id 
                              ? "text-red-500 bg-red-500/10" 
                              : "text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                          }`}
                          title={speakingId === item.id ? "Stop TTS" : "Speak translation"}
                        >
                          {speakingId === item.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() =>
                            toggleFavorite({
                              sourceLang: cleanSrcLang,
                              targetLang: item.targetLang,
                              sourceText: item.sourceText,
                              targetText: item.targetText,
                            })
                          }
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isFav 
                              ? "text-yellow-500 bg-yellow-500/10" 
                              : "text-slate-500 dark:text-slate-400 hover:text-yellow-500 dark:hover:text-yellow-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                          }`}
                          title={isFav ? "Remove from Favorites" : "Add to Favorites"}
                        >
                          <Star className="w-3.5 h-3.5" fill={isFav ? "currentColor" : "none"} />
                        </button>
                        <button
                          onClick={() => deleteHistory(item.id)}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {copiedId === item.id && (
                      <div className="absolute top-2 right-2 bg-indigo-650 dark:bg-indigo-600 text-white text-[10px] px-2 py-0.5 rounded-md font-semibold shadow-md animate-fade-in">
                        Copied
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
