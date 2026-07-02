"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, Check, Globe } from "lucide-react";

interface Language {
  code: string;
  name: string;
}

interface LanguageSelectorProps {
  languages: Language[];
  selectedCode: string;
  onChange: (code: string) => void;
  label: string;
  includeAuto?: boolean;
}

const POPULAR_LANGUAGES = ["en", "es", "fr", "de", "zh", "ja", "it", "pt", "ru", "ar"];

export default function LanguageSelector({
  languages,
  selectedCode,
  onChange,
  label,
  includeAuto = false,
}: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Reset search when closed
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setFocusedIndex(-1);
    }
  }, [isOpen]);

  // Handle selected label
  const getSelectedLabel = () => {
    if (selectedCode === "auto") return "Auto Detect";
    const lang = languages.find((l) => l.code === selectedCode);
    return lang ? lang.name : selectedCode;
  };

  // Group languages into popular and others
  const filteredLanguages = languages.filter((lang) =>
    lang.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const popularList = includeAuto 
    ? [{ code: "auto", name: "Auto Detect" }, ...filteredLanguages.filter((l) => POPULAR_LANGUAGES.includes(l.code))]
    : filteredLanguages.filter((l) => POPULAR_LANGUAGES.includes(l.code));

  const otherList = filteredLanguages.filter(
    (l) => !POPULAR_LANGUAGES.includes(l.code) && l.code !== "auto"
  );

  const combinedItems = [...popularList, ...otherList];

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setIsOpen(true);
        setFocusedIndex(0);
      }
      return;
    }

    if (e.key === "Escape") {
      setIsOpen(false);
      buttonRef.current?.focus();
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % combinedItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + combinedItems.length) % combinedItems.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < combinedItems.length) {
        onChange(combinedItems[focusedIndex].code);
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    } else if (e.key === "Tab") {
      // Let standard tab flow close it
      setIsOpen(false);
    }
  };

  // Scroll focused item into view
  useEffect(() => {
    if (focusedIndex >= 0 && listRef.current) {
      const container = listRef.current;
      const elements = container.querySelectorAll("[role='option']");
      const focusedElement = elements[focusedIndex] as HTMLElement;
      if (focusedElement) {
        const containerTop = container.scrollTop;
        const containerBottom = containerTop + container.clientHeight;
        const elemTop = focusedElement.offsetTop;
        const elemBottom = elemTop + focusedElement.clientHeight;

        if (elemTop < containerTop) {
          container.scrollTop = elemTop;
        } else if (elemBottom > containerBottom) {
          container.scrollTop = elemBottom - container.clientHeight;
        }
      }
    }
  }, [focusedIndex]);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <label className="sr-only">{label}</label>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`${label}, currently selected: ${getSelectedLabel()}`}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className="w-full flex items-center justify-between px-4 py-3 bg-white/50 dark:bg-slate-900/40 hover:bg-white/80 dark:hover:bg-slate-900/60 text-slate-800 dark:text-slate-100 font-semibold border border-slate-200/50 dark:border-slate-800/40 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 backdrop-blur-md cursor-pointer"
      >
        <div className="flex items-center space-x-2.5">
          <Globe className="w-4.5 h-4.5 text-indigo-500" />
          <span className="truncate">{getSelectedLabel()}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Search box */}
          <div className="p-3 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center space-x-2 bg-slate-50/50 dark:bg-slate-950/20">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search languages..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setFocusedIndex(0);
              }}
              className="w-full bg-transparent text-slate-800 dark:text-slate-100 text-sm focus:outline-none border-none placeholder-slate-400"
              autoFocus
              aria-label="Filter languages list"
            />
          </div>

          {/* List items */}
          <div
            ref={listRef}
            role="listbox"
            aria-label={label}
            className="max-h-64 overflow-y-auto py-1 divide-y divide-slate-100/50 dark:divide-slate-800/30"
          >
            {combinedItems.length === 0 ? (
              <div className="px-4 py-3 text-sm text-slate-400 dark:text-slate-500 text-center">
                No languages found
              </div>
            ) : (
              <>
                {/* Popular Languages Group */}
                {popularList.length > 0 && searchQuery === "" && (
                  <div className="px-3 py-1.5 bg-slate-100/30 dark:bg-slate-950/30 text-[10px] font-bold text-indigo-500 uppercase tracking-wider">
                    Popular Languages
                  </div>
                )}
                {popularList.map((lang, index) => {
                  const isSelected = selectedCode === lang.code;
                  const isFocused = index === focusedIndex;
                  return (
                    <div
                      key={`pop-${lang.code}`}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(lang.code);
                        setIsOpen(false);
                      }}
                      onMouseEnter={() => setFocusedIndex(index)}
                      className={`
                        flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors duration-150
                        ${isSelected ? "text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50/40 dark:bg-indigo-500/10" : "text-slate-700 dark:text-slate-300"}
                        ${isFocused ? "bg-slate-100 dark:bg-slate-800/50" : ""}
                      `}
                    >
                      <span>{lang.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-indigo-500" />}
                    </div>
                  );
                })}

                {/* Other Languages Group */}
                {otherList.length > 0 && searchQuery === "" && (
                  <div className="px-3 py-1.5 bg-slate-100/30 dark:bg-slate-950/30 text-[10px] font-bold text-indigo-500 uppercase tracking-wider">
                    All Languages
                  </div>
                )}
                {otherList.map((lang, index) => {
                  const actualIndex = index + popularList.length;
                  const isSelected = selectedCode === lang.code;
                  const isFocused = actualIndex === focusedIndex;
                  return (
                    <div
                      key={`other-${lang.code}`}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(lang.code);
                        setIsOpen(false);
                      }}
                      onMouseEnter={() => setFocusedIndex(actualIndex)}
                      className={`
                        flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors duration-150
                        ${isSelected ? "text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50/40 dark:bg-indigo-500/10" : "text-slate-700 dark:text-slate-300"}
                        ${isFocused ? "bg-slate-100 dark:bg-slate-800/50" : ""}
                      `}
                    >
                      <span>{lang.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-indigo-500" />}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
