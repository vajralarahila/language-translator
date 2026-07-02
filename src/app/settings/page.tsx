"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/context/TranslationContext";
import { 
  Settings as SettingsIcon, 
  Globe, 
  Key, 
  Volume2, 
  Eye, 
  Trash2, 
  Sparkles,
  Check,
  RefreshCw
} from "lucide-react";

export default function SettingsPage() {
  const { 
    settings, 
    updateSettings, 
    clearAllData, 
    theme, 
    toggleTheme, 
    highContrast, 
    toggleHighContrast,
    isLoaded 
  } = useTranslation();

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [showSavedMsg, setShowSavedMsg] = useState(false);

  // Load speech synthesis voices
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;

    const loadVoices = () => {
      const availableVoices = synth.getVoices();
      // Sort voices by language for cleaner dropdown list
      const sorted = [...availableVoices].sort((a, b) => a.lang.localeCompare(b.lang));
      setVoices(sorted);
    };

    loadVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = loadVoices;
    }
  }, []);

  const triggerSaveIndicator = () => {
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 2000);
  };

  const handleTextChange = (key: "customApiUrl" | "customApiKey", val: string) => {
    updateSettings({ [key]: val });
    triggerSaveIndicator();
  };

  const handleToggleChange = (key: "autoTranslate", val: boolean) => {
    updateSettings({ [key]: val });
    triggerSaveIndicator();
  };

  const handleSliderChange = (key: "ttsSpeed" | "ttsPitch", val: number) => {
    updateSettings({ [key]: val });
    triggerSaveIndicator();
  };

  const handleVoiceChange = (val: string) => {
    updateSettings({ ttsVoice: val });
    triggerSaveIndicator();
  };

  const handleResetData = () => {
    if (window.confirm("Are you sure you want to clear all history, favorites, and custom configurations? This cannot be undone.")) {
      clearAllData();
      alert("Application data has been successfully reset.");
    }
  };

  return (
    <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent flex items-center gap-2">
            <SettingsIcon className="w-7 h-7 text-indigo-500" />
            Settings
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Configure translations, speech synthesis, accessibility, and connection profiles.
          </p>
        </div>
        {isLoaded && showSavedMsg && (
          <div className="flex items-center space-x-1 px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-bold rounded-full animate-pulse">
            <Check className="w-3.5 h-3.5" />
            <span>Saved Automatically</span>
          </div>
        )}
      </div>

      {!isLoaded ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent" />
        </div>
      ) : (
        <div className="space-y-6">

          {/* Section 1: API Configuration */}
          <section className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl space-y-5 shadow-sm">
            <div className="flex items-center space-x-2 text-indigo-650 dark:text-indigo-400 font-bold border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5">
              <Globe className="w-5 h-5" />
              <h3 className="text-base font-bold">LibreTranslate Connection Profile</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2" htmlFor="api-url">
                  LibreTranslate API URL
                </label>
                <input
                  id="api-url"
                  type="text"
                  placeholder="https://translate.argosopentech.com (Default Fallback)"
                  value={settings.customApiUrl}
                  onChange={(e) => handleTextChange("customApiUrl", e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold"
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                  Leave empty to default to the Argos Open Tech public mirror. To use a self-hosted instance (e.g. `http://localhost:5000`), enter the address here.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2" htmlFor="api-key">
                  LibreTranslate API Key (Optional)
                </label>
                <input
                  id="api-key"
                  type="password"
                  placeholder="Enter API key for private instances..."
                  value={settings.customApiKey}
                  onChange={(e) => handleTextChange("customApiKey", e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold"
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                  Only required if your configured LibreTranslate server mandates authentication.
                </span>
              </div>
            </div>
          </section>

          {/* Section 2: Translation preferences */}
          <section className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl space-y-4 shadow-sm">
            <div className="flex items-center space-x-2 text-indigo-650 dark:text-indigo-400 font-bold border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-base font-bold">Translation Preferences</h3>
            </div>
            
            <div className="flex items-center justify-between py-2">
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-250">Auto-translate on Type</h4>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Translates source text dynamically as you type (debounced).
                </p>
              </div>
              <button
                onClick={() => handleToggleChange("autoTranslate", !settings.autoTranslate)}
                role="switch"
                aria-checked={settings.autoTranslate}
                aria-label="Toggle auto-translate on type"
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.autoTranslate ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-800"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    settings.autoTranslate ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Section 3: Text-to-Speech Settings */}
          <section className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl space-y-5 shadow-sm">
            <div className="flex items-center space-x-2 text-indigo-650 dark:text-indigo-400 font-bold border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5">
              <Volume2 className="w-5 h-5" />
              <h3 className="text-base font-bold">Text-to-Speech Parameters</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2" htmlFor="speech-voice">
                  Preferred Speech Voice
                </label>
                {voices.length === 0 ? (
                  <div className="text-xs text-slate-400 italic">
                    Loading system speech synthesis voices...
                  </div>
                ) : (
                  <select
                    id="speech-voice"
                    value={settings.ttsVoice}
                    onChange={(e) => handleVoiceChange(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-150/50 dark:bg-slate-900/50 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-medium cursor-pointer"
                  >
                    <option value="">System Default Voice (Match language)</option>
                    {voices.map((voice) => (
                      <option key={voice.name} value={voice.name}>
                        {voice.name} ({voice.lang}) {voice.default ? "[Default]" : ""}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Speed Slider */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    <label htmlFor="tts-speed">Speed rate</label>
                    <span className="font-mono">{settings.ttsSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    id="tts-speed"
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={settings.ttsSpeed}
                    onChange={(e) => handleSliderChange("ttsSpeed", parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>

                {/* Pitch Slider */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    <label htmlFor="tts-pitch">Speech Pitch</label>
                    <span className="font-mono">{settings.ttsPitch.toFixed(1)}x</span>
                  </div>
                  <input
                    id="tts-pitch"
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={settings.ttsPitch}
                    onChange={(e) => handleSliderChange("ttsPitch", parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Accessibility controls */}
          <section className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl space-y-4 shadow-sm">
            <div className="flex items-center space-x-2 text-indigo-650 dark:text-indigo-400 font-bold border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5">
              <Eye className="w-5 h-5" />
              <h3 className="text-base font-bold">Accessibility Options</h3>
            </div>
            
            <div className="flex items-center justify-between py-1">
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-250">High Contrast Contrast</h4>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Increases contrast levels for components to optimize readability.
                </p>
              </div>
              <button
                onClick={toggleHighContrast}
                role="switch"
                aria-checked={highContrast}
                aria-label="Toggle High Contrast Mode"
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  highContrast ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-800"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    highContrast ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Section 5: Danger Zone */}
          <section className="p-6 bg-red-500/5 dark:bg-red-950/5 border border-red-500/20 dark:border-red-500/10 rounded-3xl space-y-4 shadow-sm">
            <div className="flex items-center space-x-2 text-red-500 font-bold border-b border-red-500/10 pb-2.5">
              <Trash2 className="w-5 h-5" />
              <h3 className="text-base font-bold">Danger Zone</h3>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200">Reset Application Workspace</h4>
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-md">
                  This wipes all translation history entries, favorites, and settings values stored locally.
                </p>
              </div>
              <button
                onClick={handleResetData}
                className="px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors shadow-sm self-start sm:self-auto shrink-0"
              >
                Clear All Local Data
              </button>
            </div>
          </section>

        </div>
      )}
    </div>
  );
}
