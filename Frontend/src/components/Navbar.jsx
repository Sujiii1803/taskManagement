import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Search, Menu, ChevronDown, User, Settings, LogOut, Check } from "lucide-react";

const Navbar = ({ toggleSidebar, toggleCollapse, isCollapsed }) => {
  const { currentUser, logout } = useAuth();
  const { activities } = useTasks();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(3);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      logout();
    }
  };

  const handleNotificationClick = () => {
    setNotifOpen(!notifOpen);
    setUnreadNotifs(0);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-zinc-200 bg-white/80 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="flex items-center space-x-3">
        {/* Toggle Hamburger Button Mobile */}
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Collapse Sidebar Desktop Button */}
        <button
          onClick={toggleCollapse}
          className="hidden rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white lg:block"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search Bar */}
        <div className="relative hidden max-w-xs sm:block">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search dashboard..."
            className="h-9 w-64 rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-xs font-medium outline-none transition-all focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500 dark:focus:bg-zinc-950"
          />
        </div>
      </div>

      {/* Right Side Icons */}
      <div className="flex items-center space-x-3">
        {/* Search button on small screens */}
        <button className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white sm:hidden">
          <Search className="h-5 w-5" />
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={handleNotificationClick}
            className="relative rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifs > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[9px] font-bold text-white ring-2 ring-white dark:ring-zinc-950">
                {unreadNotifs}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-80 origin-top-right rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 z-50">
              <div className="flex items-center justify-between border-b border-zinc-100 px-3 py-2 dark:border-zinc-800">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white">Recent Activities</span>
                {unreadNotifs === 0 && (
                  <span className="flex items-center text-[10px] text-emerald-500 font-medium">
                    <Check className="mr-0.5 h-3 w-3" /> Up to date
                  </span>
                )}
              </div>
              <div className="mt-1 max-h-64 overflow-y-auto">
                {activities.slice(0, 5).map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-col rounded-xl px-3 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <span className="text-xs text-zinc-800 dark:text-zinc-300">
                      <strong className="font-semibold text-zinc-950 dark:text-white">{act.userName}</strong> {act.action}{" "}
                      <span className="italic font-medium text-brand-600 dark:text-brand-400">"{act.target}"</span>
                    </span>
                    <span className="mt-1 text-[9px] text-zinc-400 dark:text-zinc-500">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
                {activities.length === 0 && (
                  <div className="py-6 text-center text-xs text-zinc-400">
                    No recent notifications
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center space-x-2 rounded-xl p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {currentUser && (
              <>
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-8 w-8 rounded-full object-cover ring-2 ring-brand-500/10"
                />
                <span className="hidden text-xs font-medium text-zinc-700 dark:text-zinc-300 md:block">
                  {currentUser.name}
                </span>
                <ChevronDown className="hidden h-4 w-4 text-zinc-400 md:block" />
              </>
            )}
          </button>

          {/* Profile Dropdown Menu */}
          {profileOpen && currentUser && (
            <div className="absolute right-0 mt-2.5 w-56 origin-top-right rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 z-50">
              <div className="border-b border-zinc-100 px-3 py-2.5 dark:border-zinc-800">
                <p className="text-xs font-semibold text-zinc-900 dark:text-white leading-tight">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">
                  {currentUser.email}
                </p>
              </div>
              <div className="mt-1.5 space-y-0.5">
                <Link
                  to="/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center rounded-xl px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
                >
                  <User className="mr-2.5 h-4 w-4 text-zinc-400" />
                  My Profile
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center rounded-xl px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
                >
                  <Settings className="mr-2.5 h-4 w-4 text-zinc-400" />
                  Account Settings
                </Link>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center rounded-xl px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-950/20 dark:hover:text-red-400 transition-colors"
                >
                  <LogOut className="mr-2.5 h-4 w-4 text-zinc-400" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
