import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f4ef] dark:bg-[#1d211d]">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((current) => !current)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div
        className={`min-h-screen transition-[margin] duration-200 ${
          collapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        <Topbar onMenuClick={() => setMobileOpen(true)} />

        <main className="mx-auto w-full max-w-[1600px] px-5 py-7 sm:px-7 lg:px-10 lg:py-9">
          <Outlet />
        </main>

        <footer className="mx-auto max-w-[1600px] border-t border-[#e4e3dc] px-5 py-5 text-[11px] text-[#999d94] sm:px-7 lg:px-10 dark:border-[#30342f]">
          CollabSphere
          <span className="mx-2">·</span>
          Workspace management
        </footer>
      </div>
    </div>
  );
}

export default AppLayout;
