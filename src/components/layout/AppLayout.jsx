import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { WorkspaceProvider } from "../../context/WorkspaceContext";

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <WorkspaceProvider>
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

          <footer className="px-5 py-5 text-center text-xs text-[#92968d] sm:px-7 lg:px-10">
            CollabSphere · Built for better collaboration
          </footer>
        </div>
      </div>
    </WorkspaceProvider>
  );
}

export default AppLayout;
