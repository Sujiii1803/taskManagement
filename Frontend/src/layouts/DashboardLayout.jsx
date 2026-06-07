import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const DashboardLayout = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const toggleDesktopCollapse = () => {
    setDesktopCollapsed(!desktopCollapsed);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      {/* Sidebar navigation */}
      <Sidebar
        isOpen={mobileSidebarOpen}
        toggleSidebar={toggleMobileSidebar}
        isCollapsed={desktopCollapsed}
        toggleCollapse={toggleDesktopCollapse}
      />

      {/* Main content body wrapper */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <Navbar
          toggleSidebar={toggleMobileSidebar}
          toggleCollapse={toggleDesktopCollapse}
          isCollapsed={desktopCollapsed}
        />

        {/* Scrollable contents panel */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
