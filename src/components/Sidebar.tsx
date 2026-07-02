"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/context/TranslationContext";
import { 
  Languages, 
  History, 
  Star, 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Eye, 
  Menu, 
  X,
  Sparkles,
  User
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme, highContrast, toggleHighContrast } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: "Translator", href: "/", icon: Languages },
    { name: "Profile", href: "/profile", icon: User },
    { name: "History", href: "/history", icon: History },
    { name: "Favorites", href: "/favorites", icon: Star },
    { name: "Settings", href: "/settings", icon: SettingsIcon },
  ];

  const toggleMobileMenu = () => setIsOpen(!isOpen);
  const closeMobileMenu = () => setIsOpen(false);

  return (
    <>
      {/* Mobile Top Navbar */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 z-40 flex items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-lg" onClick={closeMobileMenu}>
          <div className="p-1.5 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-lg border border-indigo-500/30">
            <Languages className="w-5 h-5" />
          </div>
          <span>AuraTranslate</span>
        </Link>
        <button
          onClick={toggleMobileMenu}
          aria-label="Toggle Navigation Menu"
          className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={closeMobileMenu}
        />
      )}

      {/* Main Sidebar (Desktop fixed, Mobile sliding panel) */}
      <aside
        className={`
          fixed top-0 bottom-0 left-0 w-64 z-50
          transition-transform duration-300 ease-in-out
          flex flex-col
          bg-white/80 dark:bg-slate-950/75
          backdrop-blur-xl
          border-r border-slate-200/40 dark:border-slate-800/50
          shadow-[2px_0_20px_-5px_rgba(0,0,0,0.05)] dark:shadow-[2px_0_30px_-10px_rgba(0,0,0,0.5)]
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          ${isOpen ? "pt-4" : "pt-8 md:pt-8"}
          h-full
        `}
      >
        {/* Close button for mobile inside sidebar */}
        <div className="md:hidden absolute top-4 right-4">
          <button 
            onClick={closeMobileMenu}
            className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Brand Logo */}
        <div className="px-6 mb-8 flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/30 text-white">
            <Languages className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent flex items-center gap-1.5">
              AuraTranslate
              <Sparkles className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
            </h1>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">AI translation hub</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                className={`
                  flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? "bg-gradient-to-r from-indigo-500/10 to-violet-500/10 dark:from-indigo-500/15 dark:to-violet-500/15 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-500 dark:border-indigo-400 pl-3 font-semibold shadow-inner" 
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:text-slate-900 dark:hover:text-slate-100"
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer controls (Theme & Accessibility) */}
        <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/50 space-y-2">
          <div className="flex items-center justify-between gap-2 p-1.5 bg-slate-100/60 dark:bg-slate-900/60 rounded-xl border border-slate-200/30 dark:border-slate-800/40">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`
                flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition-all duration-300
                ${theme === "dark"
                  ? "bg-slate-800 text-yellow-400 shadow-md border border-slate-700/50"
                  : "bg-white text-slate-800 shadow-sm border border-slate-200"
                }
              `}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? (
                <>
                  <Moon className="w-4 h-4 text-yellow-400" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light</span>
                </>
              )}
            </button>

            {/* High Contrast Toggle Button */}
            <button
              onClick={toggleHighContrast}
              className={`
                flex items-center justify-center p-2 rounded-lg text-xs font-medium transition-all duration-300
                ${highContrast
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }
              `}
              title="Toggle High Contrast Mode"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">v1.0.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
