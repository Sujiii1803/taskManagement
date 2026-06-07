import React from "react";
import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  CheckSquare,
  Kanban,
  Calendar,
  FolderGit2,
  Users,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  X
} from "lucide-react";
import { motion } from "framer-motion";

const menuItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/tasks", label: "Tasks", icon: CheckSquare },
  { path: "/kanban", label: "Kanban", icon: Kanban },
  { path: "/calendar", label: "Calendar", icon: Calendar },
  { path: "/projects", label: "Projects", icon: FolderGit2 },
  { path: "/team", label: "Team", icon: Users },
  { path: "/profile", label: "Profile", icon: User },
  { path: "/settings", label: "Settings", icon: Settings }
];

const Sidebar = ({ isOpen, toggleSidebar, isCollapsed, toggleCollapse }) => {
  const { theme, toggleTheme } = useTheme();
  const { logout, currentUser } = useAuth();

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      logout();
    }
  };

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-900/40 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-zinc-200 bg-white transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-950 lg:static lg:z-30
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${isCollapsed ? "w-20" : "w-64"}`}
      >
        {/* Header/Logo */}
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-2 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 text-white shadow-md shadow-brand-500/10">
              <span className="font-sans font-bold">A</span>
            </div>
            {!isCollapsed && (
              <span className="text-lg font-bold tracking-tight text-gradient font-sans whitespace-nowrap">
                Antigravity
              </span>
            )}
          </div>

          {/* Close button on Mobile */}
          <button
            onClick={toggleSidebar}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Card inside Sidebar (when expanded) */}
        {!isCollapsed && currentUser && (
          <div className="mx-4 my-3 flex items-center space-x-3 rounded-xl border border-zinc-100 bg-zinc-50/50 p-3 dark:border-zinc-900 dark:bg-zinc-900/30">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-9 w-9 rounded-full object-cover ring-2 ring-brand-500/20"
            />
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                {currentUser.name}
              </h4>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                {currentUser.role}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 group relative
                  ${
                    isActive
                      ? "bg-brand-500 text-white shadow-md shadow-brand-500/20"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`h-5 w-5 shrink-0 ${isActive ? "" : "text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300"}`} />
                    {!isCollapsed && <span className="ml-3 truncate">{item.label}</span>}
                    
                    {/* Tooltip on Collapsed Sidebar */}
                    {isCollapsed && (
                      <div className="pointer-events-none absolute left-full ml-4 rounded-md bg-zinc-950 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 dark:bg-zinc-900 z-50 whitespace-nowrap">
                        {item.label}
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800 space-y-1">
          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-white transition-colors duration-150"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5 text-amber-500" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-500" />
            )}
            {!isCollapsed && (
              <span className="ml-3">
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </span>
            )}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-red-950/20 dark:hover:text-red-400 transition-colors duration-150"
          >
            <LogOut className="h-5 w-5 text-zinc-400 group-hover:text-red-500 shrink-0" />
            {!isCollapsed && <span className="ml-3 text-left">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
