"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/context/TranslationContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, 
  Sparkles, 
  Check, 
  Clock, 
  History, 
  Star, 
  Shield, 
  Languages, 
  Mail,
  Phone,
  Calendar,
  MapPin,
  Lock,
  Bell,
  Eye,
  EyeOff,
  AlertCircle,
  Activity,
  Laptop,
  Smartphone
} from "lucide-react";

interface Language {
  code: string;
  name: string;
}

const AVATAR_GRADIENTS = [
  "from-violet-500 to-indigo-500",
  "from-pink-500 to-rose-500",
  "from-emerald-400 to-teal-600",
  "from-amber-400 to-orange-500",
  "from-cyan-400 to-blue-500",
];

const ROLES = [
  "Language Learner",
  "Software Engineer",
  "Student",
  "Professional Translator",
  "Frequent Traveler",
  "Content Creator",
  "Business Professional",
];

export default function ProfilePage() {
  const { 
    profile, 
    updateProfile, 
    history, 
    favorites, 
    isLoaded 
  } = useTranslation();

  // Basic Details
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [location, setLocation] = useState("");
  const [avatarColor, setAvatarColor] = useState("from-violet-500 to-indigo-500");
  const [nativeLang, setNativeLang] = useState("en");

  // Toggle Edit mode
  const [isEditing, setIsEditing] = useState(false);

  // Security (Change Password)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Notifications
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(false);
  const [notifWeeklyDigest, setNotifWeeklyDigest] = useState(true);

  // UI state
  const [languages, setLanguages] = useState<Language[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [completionProgress, setCompletionProgress] = useState(0);

  // Sync state on load
  useEffect(() => {
    if (isLoaded && profile) {
      setFullName(profile.name || "");
      setRole(profile.role || "Language Learner");
      setNativeLang(profile.nativeLang || "en");
      setAvatarColor((profile as any).avatarColor || "from-violet-500 to-indigo-500");
      
      // Secondary details initialized from localStorage or mock defaults
      setEmail((profile as any).email || "explorer@auratranslate.com");
      setPhone((profile as any).phone || "+1 (555) 019-2834");
      setDob((profile as any).dob || "1998-05-12");
      setLocation((profile as any).location || "San Francisco, CA");

      // Load mock notifications state
      const savedNotifs = localStorage.getItem("translator-profile-notifs");
      if (savedNotifs) {
        const parsed = JSON.parse(savedNotifs);
        setNotifEmail(parsed.email ?? true);
        setNotifPush(parsed.push ?? false);
        setNotifWeeklyDigest(parsed.weeklyDigest ?? true);
      }
    }
  }, [isLoaded, profile]);

  // Load languages for dropdown
  useEffect(() => {
    async function fetchLanguages() {
      try {
        const res = await fetch("/api/languages");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setLanguages(data);
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    fetchLanguages();
  }, []);

  // Compute profile completion progress dynamically
  useEffect(() => {
    let fields = 0;
    let total = 7;

    if (fullName.trim()) fields++;
    if (email.trim()) fields++;
    if (phone.trim()) fields++;
    if (dob.trim()) fields++;
    if (location.trim()) fields++;
    if (nativeLang.trim()) fields++;
    if (avatarColor.trim()) fields++;

    setCompletionProgress(Math.round((fields / total) * 100));
  }, [fullName, email, phone, dob, location, nativeLang, avatarColor]);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: fullName,
      role,
      nativeLang,
      avatarColor,
      email,
      phone,
      dob,
      location,
    } as any);

    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess(false);

    if (!currentPassword) {
      setPasswordError("Current password is required");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    // Success simulation
    setPasswordSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setTimeout(() => setPasswordSuccess(false), 3000);
  };

  const handleNotificationChange = (key: "email" | "push" | "weeklyDigest", val: boolean) => {
    const nextState = {
      email: key === "email" ? val : notifEmail,
      push: key === "push" ? val : notifPush,
      weeklyDigest: key === "weeklyDigest" ? val : notifWeeklyDigest,
    };
    
    if (key === "email") setNotifEmail(val);
    if (key === "push") setNotifPush(val);
    if (key === "weeklyDigest") setNotifWeeklyDigest(val);

    localStorage.setItem("translator-profile-notifs", JSON.stringify(nextState));
  };

  // Mock activity and login history arrays
  const mockActivities = [
    { id: "1", type: "translate", text: "Translated 'Welcome to our platform' to French", time: "2 hours ago" },
    { id: "2", type: "favorite", text: "Starred translation 'Have a safe flight'", time: "6 hours ago" },
    { id: "3", type: "settings", text: "Adjusted TTS voice speed to 1.2x", time: "Yesterday" },
  ];

  const mockLoginHistory = [
    { id: "1", device: "Chrome / Windows 11", location: "San Francisco, USA", status: "Active Now", icon: Laptop },
    { id: "2", device: "Safari / iPhone 15", location: "San Francisco, USA", status: "3 hours ago", icon: Smartphone },
    { id: "3", device: "Chrome / Windows 11", location: "San Jose, USA", status: "June 15, 2026", icon: Laptop },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent flex items-center gap-2">
            <User className="w-7 h-7 text-indigo-500" />
            Profile Settings
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
            Manage your credentials, preferences, notifications, and security options.
          </p>
        </div>
        
        {saveSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center space-x-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-xs font-bold rounded-full animate-pulse self-start sm:self-auto"
          >
            <Check className="w-4 h-4" />
            <span>Profile Saved!</span>
          </motion.div>
        )}
      </div>

      {!isLoaded ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Panel: Profile completion & summary */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Glass Identity Card */}
            <motion.div 
              whileHover={{ y: -4 }}
              className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl shadow-md text-center flex flex-col items-center space-y-4"
            >
              {/* Avatar circle */}
              <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-500/20 border-4 border-white dark:border-slate-900 transition-all duration-300`}>
                {fullName ? fullName.substring(0, 2).toUpperCase() : "TE"}
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">{fullName || "Aura Explorer"}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{role || "Language Learner"}</p>
              </div>

              {/* Status Badge */}
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full border border-indigo-500/15">
                <Shield className="w-3.5 h-3.5" />
                <span>Aura Pro Tier</span>
              </div>
            </motion.div>

            {/* Profile Completion Card */}
            <motion.div 
              whileHover={{ y: -4 }}
              className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl shadow-md space-y-4"
            >
              <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span>Profile Completeness</span>
                <span className="font-mono text-indigo-500">{completionProgress}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${completionProgress}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full"
                />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                Keep your details updated. A complete profile helps system voice personalization.
              </p>
            </motion.div>

            {/* Recent Activities Section */}
            <motion.div 
              whileHover={{ y: -4 }}
              className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl shadow-md space-y-4"
            >
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-350 border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5 flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-500" />
                Recent Activity
              </h4>
              <div className="space-y-3.5">
                {mockActivities.map((act) => (
                  <div key={act.id} className="flex flex-col space-y-0.5">
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold leading-snug">{act.text}</span>
                    <span className="text-[10px] text-slate-400 font-medium font-mono">{act.time}</span>
                  </div>
                ))}
              </div>
            </motion.div>

          </div>

          {/* Right Panel: Form Fields and preferences */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Edit details form card */}
            <form onSubmit={handleProfileSave} className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl shadow-md space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-500" />
                  Personal Information
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer ${
                    isEditing 
                      ? "bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-300"
                      : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500 hover:text-white"
                  }`}
                >
                  {isEditing ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label htmlFor="p-name" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    required
                    disabled={!isEditing}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold disabled:opacity-60"
                  />
                </div>

                {/* Role dropdown */}
                <div>
                  <label htmlFor="p-role" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Role & Goal
                  </label>
                  <select
                    id="p-role"
                    disabled={!isEditing}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                {/* Email Address */}
                <div className="relative">
                  <label htmlFor="p-email" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      id="p-email"
                      type="email"
                      required
                      disabled={!isEditing}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label htmlFor="p-phone" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      id="p-phone"
                      type="text"
                      disabled={!isEditing}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Date of Birth */}
                <div>
                  <label htmlFor="p-dob" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      id="p-dob"
                      type="date"
                      disabled={!isEditing}
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label htmlFor="p-location" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      id="p-location"
                      type="text"
                      disabled={!isEditing}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Native Language Select */}
                <div>
                  <label htmlFor="p-native-lang" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Native Language Preference
                  </label>
                  <div className="relative">
                    <Languages className="absolute left-3.5 top-3.5 w-4 h-4 text-indigo-500" />
                    <select
                      id="p-native-lang"
                      disabled={!isEditing}
                      value={nativeLang}
                      onChange={(e) => setNativeLang(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      {languages.length === 0 ? (
                        <option value="en">English (Default)</option>
                      ) : (
                        languages.map((l) => (
                          <option key={l.code} value={l.code}>{l.name}</option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                {/* Avatar gradient theme picker */}
                {isEditing && (
                  <div>
                    <span className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Avatar Gradient Profile
                    </span>
                    <div className="flex gap-2.5 pt-1">
                      {AVATAR_GRADIENTS.map((gradient) => {
                        const isSelected = avatarColor === gradient;
                        return (
                          <button
                            key={gradient}
                            type="button"
                            onClick={() => setAvatarColor(gradient)}
                            aria-label={`Select avatar style: ${gradient}`}
                            className={`w-9 h-9 rounded-full bg-gradient-to-br ${gradient} cursor-pointer transition-all duration-300 relative hover:scale-105 active:scale-95 ${
                              isSelected ? "ring-2 ring-indigo-500 scale-105" : "opacity-80"
                            }`}
                          >
                            {isSelected && (
                              <Check className="w-4.5 h-4.5 text-white absolute inset-0 m-auto" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Save changes buttons */}
              {isEditing && (
                <motion.button
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-750 text-white font-bold rounded-2xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/35 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  Save Profile Changes
                </motion.button>
              )}
            </form>

            {/* Notification settings card */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl shadow-md space-y-4"
            >
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5 flex items-center gap-2">
                <Bell className="w-5 h-5 text-indigo-500" />
                Notification Preferences
              </h3>

              <div className="space-y-4.5">
                {/* Email Alerts */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Email Notifications</h4>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Receive translation history backups and usage digests.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNotificationChange("email", !notifEmail)}
                    role="switch"
                    aria-checked={notifEmail}
                    className={`relative inline-flex h-6.5 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      notifEmail ? "bg-indigo-650" : "bg-slate-300 dark:bg-slate-800"
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      notifEmail ? "translate-x-4.5" : "translate-x-0"
                    }`} />
                  </button>
                </div>

                {/* Push Notifications */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Push Notifications</h4>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Get desktop alert status codes for background processing.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNotificationChange("push", !notifPush)}
                    role="switch"
                    aria-checked={notifPush}
                    className={`relative inline-flex h-6.5 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      notifPush ? "bg-indigo-650" : "bg-slate-300 dark:bg-slate-800"
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      notifPush ? "translate-x-4.5" : "translate-x-0"
                    }`} />
                  </button>
                </div>

                {/* Weekly report */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Weekly Learning Report</h4>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Get statistics on language progress, word counts, and recommendations.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNotificationChange("weeklyDigest", !notifWeeklyDigest)}
                    role="switch"
                    aria-checked={notifWeeklyDigest}
                    className={`relative inline-flex h-6.5 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      notifWeeklyDigest ? "bg-indigo-650" : "bg-slate-300 dark:bg-slate-800"
                    }`}
                  >
                    <span className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      notifWeeklyDigest ? "translate-x-4.5" : "translate-x-0"
                    }`} />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Change Password / Security card */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl shadow-md space-y-4"
            >
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5 flex items-center gap-2">
                <Lock className="w-5 h-5 text-indigo-500" />
                Change Password & Credentials
              </h3>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Current Password */}
                  <div>
                    <label htmlFor="s-curr-pass" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Current Password
                    </label>
                    <input
                      id="s-curr-pass"
                      type={showPasswords ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold"
                    />
                  </div>

                  {/* New Password */}
                  <div>
                    <label htmlFor="s-new-pass" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      New Password
                    </label>
                    <input
                      id="s-new-pass"
                      type={showPasswords ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold"
                    />
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label htmlFor="s-conf-pass" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Confirm New Password
                    </label>
                    <input
                      id="s-conf-pass"
                      type={showPasswords ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-semibold"
                    />
                  </div>
                </div>

                {passwordError && (
                  <div className="flex items-center space-x-2 text-red-500 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4" />
                    <span>{passwordError}</span>
                  </div>
                )}

                {passwordSuccess && (
                  <div className="flex items-center space-x-2 text-green-500 text-xs font-semibold">
                    <Check className="w-4 h-4" />
                    <span>Password successfully updated!</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1.5 cursor-pointer"
                  >
                    {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPasswords ? "Hide Passwords" : "Show Passwords"}</span>
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-650 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </motion.div>

            {/* Login history section */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-6 bg-white/40 dark:bg-slate-950/45 backdrop-blur-xl border border-slate-200/40 dark:border-slate-800/40 rounded-3xl shadow-md space-y-4"
            >
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100/50 dark:border-slate-900/50 pb-2.5 flex items-center gap-2">
                <Laptop className="w-5 h-5 text-indigo-500" />
                Active Sessions & Login History
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold">
                      <th className="py-2.5 pr-4">Device</th>
                      <th className="py-2.5 pr-4">Location</th>
                      <th className="py-2.5 text-right">Last Login Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-900/50 text-slate-700 dark:text-slate-350 font-medium">
                    {mockLoginHistory.map((login) => {
                      const DeviceIcon = login.icon;
                      return (
                        <tr key={login.id}>
                          <td className="py-3 flex items-center space-x-2">
                            <DeviceIcon className="w-4 h-4 text-indigo-500/80" />
                            <span>{login.device}</span>
                          </td>
                          <td className="py-3">{login.location}</td>
                          <td className={`py-3 text-right font-semibold ${
                            login.status === "Active Now" 
                              ? "text-green-500 dark:text-green-400 font-bold" 
                              : "text-slate-400 dark:text-slate-500"
                          }`}>
                            {login.status}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>

          </div>

        </div>
      )}

    </div>
  );
}
