import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { User, Mail, Shield, Bell, CheckCircle2, Sliders, Settings } from "lucide-react";

const AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80"
];

const ProfilePage = () => {
  const { currentUser, updateProfile, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(currentUser?.avatar || AVATAR_PRESETS[0]);
  const [activeTab, setActiveTab] = useState("info"); // 'info' or 'preferences'

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: currentUser?.name || "",
      email: currentUser?.email || "",
      role: currentUser?.role || "",
      bio: currentUser?.bio || "Managing cross-functional engineering teams at SaaS Corp.",
      notifications: currentUser?.notifications ?? true
    }
  });

  const onSubmit = async (data) => {
    setSuccessMsg("");
    const updatedUser = {
      ...data,
      avatar: selectedAvatar
    };
    const ok = await updateProfile(updatedUser);
    if (ok) {
      setSuccessMsg("Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 3500);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Panel */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
          Profile Settings
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Customize your profile info, avatar selector, and account notification preferences.
        </p>
      </div>

      {successMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-2 rounded-xl bg-emerald-50 p-4 text-xs text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-250/15"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </motion.div>
      )}

      {/* Tabs list */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 space-x-4">
        <button
          onClick={() => setActiveTab("info")}
          className={`pb-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === "info"
              ? "border-brand-500 text-brand-600 dark:text-brand-400 font-extrabold"
              : "border-transparent text-zinc-500 hover:text-zinc-850 dark:hover:text-white"
          }`}
        >
          User Information
        </button>
        <button
          onClick={() => setActiveTab("preferences")}
          className={`pb-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === "preferences"
              ? "border-brand-500 text-brand-600 dark:text-brand-400 font-extrabold"
              : "border-transparent text-zinc-500 hover:text-zinc-850 dark:hover:text-white"
          }`}
        >
          App Preferences & Theme
        </button>
      </div>

      {/* Forms Area */}
      <div className="glass-card p-6 rounded-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {activeTab === "info" ? (
            /* TAB 1: USER INFO & AVATARS */
            <div className="space-y-6">
              {/* Preset Avatar Selector */}
              <div className="space-y-2.5">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-350">
                  Select Profile Avatar
                </span>
                <div className="flex flex-wrap gap-3 items-center">
                  <img
                    src={selectedAvatar}
                    alt="Current Avatar"
                    className="h-16 w-16 rounded-full object-cover ring-4 ring-brand-500/20 shadow-md mr-3"
                  />
                  <div className="flex gap-2">
                    {AVATAR_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedAvatar(preset)}
                        className={`h-9 w-9 rounded-full overflow-hidden border-2 transition hover:scale-105 shrink-0
                          ${selectedAvatar === preset ? "border-brand-600 scale-105" : "border-transparent"}`}
                      >
                        <img src={preset} alt="preset" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Text Fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      {...register("name", { required: "Name is required" })}
                      className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900"
                    />
                  </div>
                  {errors.name && (
                    <p className="text-[10px] text-red-500 font-semibold">{errors.name.message}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="email"
                      {...register("email", { required: "Email is required" })}
                      className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[10px] text-red-500 font-semibold">{errors.email.message}</p>
                  )}
                </div>

                {/* Role */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Job Title / Role
                  </label>
                  <div className="relative">
                    <Shield className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      {...register("role")}
                      className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Biography
                  </label>
                  <textarea
                    rows="3"
                    {...register("bio")}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* TAB 2: PREFERENCES (THEME & SWITCHES) */
            <div className="space-y-6">
              {/* Theme Selector */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Global Dashboard Theme
                </span>
                <div className="flex items-center space-x-3.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (theme !== "light") toggleTheme();
                    }}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold border transition
                      ${
                        theme === "light"
                          ? "bg-brand-50 text-brand-700 border-brand-500"
                          : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400"
                      }`}
                  >
                    Light Theme
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (theme !== "dark") toggleTheme();
                    }}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold border transition
                      ${
                        theme === "dark"
                          ? "bg-brand-950/20 text-brand-400 border-brand-800"
                          : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400"
                      }`}
                  >
                    Dark Theme
                  </button>
                </div>
              </div>

              {/* Notification preferences switches */}
              <div className="space-y-3.5 pt-3 border-t border-zinc-100 dark:border-zinc-850">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Account Notification Preference
                </span>
                <div className="flex items-center justify-between py-2">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">Email alerts</p>
                    <p className="text-[10px] text-zinc-400">Receive notifications when tasks are assigned to you</p>
                  </div>
                  <input
                    type="checkbox"
                    {...register("notifications")}
                    className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action button */}
          <div className="flex justify-end pt-4 border-t border-zinc-150/60 dark:border-zinc-800">
            <button
              type="submit"
              disabled={loading}
              className="flex h-10 items-center justify-center rounded-xl bg-brand-600 px-6 text-xs font-bold text-white transition hover:bg-brand-700 disabled:bg-brand-400 shadow-md shadow-brand-500/10"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                "Save Profile Preferences"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
