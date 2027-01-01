import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  AlertCircle,
} from "lucide-react";

import ThemeToggle from "../common/ThemeToggle";
import { useAuth } from "../../context/AuthContext";

const pageTitles = {
  "/dashboard": "Overview",
  "/projects": "Projects",
  "/tasks": "My tasks",
  "/calendar": "Calendar",
  "/team": "Team members",
  "/settings": "Settings",
  "/profile": "My profile",
};

function Topbar({ onMenuClick }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const currentTitle =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith("/projects/")
      ? "Project details"
      : "Workspace");

  const displayName = user?.name || user?.fullName || "User";
  const email = user?.email || "";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    setLogoutError("");

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(
        error?.response?.data?.message ||
          "Unable to sign out. Please try again.",
      );
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#e4e3dc] bg-[#f8f8f4]/95 px-4 backdrop-blur-sm md:px-8 dark:border-[#30342f] dark:bg-[#20241f]/95">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-md p-2 text-[#666c63] transition-colors hover:bg-[#eeeee8] lg:hidden dark:text-[#c0c4bb] dark:hover:bg-[#30342f]"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#292e28] dark:text-[#f0f0e9]">
            {currentTitle}
          </p>
          <p className="mt-0.5 hidden text-xs text-[#92958d] sm:block">
            CollabSphere / {currentTitle}
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 md:gap-5">
        <ThemeToggle />

        <div className="h-7 w-px bg-[#e4e3dc] dark:bg-[#383d36]" />

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((current) => !current)}
            aria-expanded={profileOpen}
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-[#eeeee8] dark:hover:bg-[#30342f]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e2e8df] text-xs font-semibold text-[#405a44] dark:bg-[#354638] dark:text-[#d8e4d4]">
              {initials || "U"}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-[140px] truncate text-xs font-medium text-[#30352e] dark:text-[#f0f0e9]">
                {displayName}
              </p>
              <p className="max-w-[140px] truncate text-[11px] text-[#92958d]">
                {email}
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-[#858980] transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <>
              <button
                type="button"
                aria-label="Close profile menu"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setProfileOpen(false)}
              />

              <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-lg border border-[#e4e3dc] bg-[#fbfbf8] shadow-lg shadow-black/5 dark:border-[#383d36] dark:bg-[#252a24]">
                <div className="border-b border-[#e8e7e0] px-4 py-3 dark:border-[#383d36]">
                  <p className="truncate text-sm font-medium text-[#30352e] dark:text-[#f0f0e9]">
                    {displayName}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#92958d]">
                    {email}
                  </p>
                </div>

                <div className="p-1.5">
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-[#62685f] hover:bg-[#eeeee8] dark:text-[#c0c4bb] dark:hover:bg-[#30342f]"
                  >
                    <UserRound size={16} />
                    My profile
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-[#62685f] hover:bg-[#eeeee8] dark:text-[#c0c4bb] dark:hover:bg-[#30342f]"
                  >
                    <Settings size={16} />
                    Account settings
                  </Link>

                  <div className="my-1 border-t border-[#e8e7e0] dark:border-[#383d36]" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-[#a34c43] hover:bg-[#f6eeeb] dark:text-[#e6a39a] dark:hover:bg-[#3b2c29]"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>

                  {logoutError && (
                    <p className="flex items-start gap-2 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle size={14} className="mt-0.5 shrink-0" />
                      {logoutError}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
