import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  CalendarDays,
  Users,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Layers3,
} from "lucide-react";

const primaryLinks = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", path: "/projects", icon: FolderKanban },
  { label: "My tasks", path: "/tasks", icon: CheckSquare },
  { label: "Calendar", path: "/calendar", icon: CalendarDays },
];

const teamLinks = [{ label: "Team members", path: "/team", icon: Users }];

function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  const linkClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
      isActive
        ? "bg-[#e9ede7] text-[#344b38] font-medium dark:bg-[#303b31] dark:text-[#d6e2d3]"
        : "text-[#777b73] hover:bg-[#eeeee8] hover:text-[#292e28] dark:text-[#a5aaa1] dark:hover:bg-[#292e29] dark:hover:text-[#f0f0e9]"
    }`;

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#e4e3dc] bg-[#f8f8f4] transition-all duration-200 dark:border-[#30342f] dark:bg-[#20241f] ${
          collapsed ? "w-20" : "w-64"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[72px] items-center justify-between border-b border-[#e4e3dc] px-5 dark:border-[#30342f]">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#344b38] text-white dark:bg-[#526b58]">
              <Layers3 size={19} strokeWidth={1.8} />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <p className="text-[15px] font-semibold tracking-tight text-[#292e28] dark:text-[#f0f0e9]">
                  CollabSphere
                </p>
                <p className="text-[10px] tracking-[0.12em] text-[#898d84]">
                  WORK MANAGEMENT
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-md p-1.5 text-[#777b73] hover:bg-[#eeeee8] lg:hidden dark:hover:bg-[#30342f]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-7">
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.14em] text-[#999c94]">
              WORKSPACE
            </p>
          )}

          <div className="space-y-1">
            {primaryLinks.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/dashboard"}
                onClick={onClose}
                className={linkClass}
                title={collapsed ? label : undefined}
              >
                <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </div>

          <div className="my-7 border-t border-[#e7e6df] dark:border-[#30342f]" />

          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.14em] text-[#999c94]">
              PEOPLE
            </p>
          )}

          <div className="space-y-1">
            {teamLinks.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={linkClass}
                title={collapsed ? label : undefined}
              >
                <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Bottom navigation */}
        <div className="border-t border-[#e4e3dc] p-3 dark:border-[#30342f]">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={linkClass}
            title={collapsed ? "Settings" : undefined}
          >
            <Settings size={18} strokeWidth={1.8} className="shrink-0" />
            {!collapsed && <span>Settings</span>}
          </NavLink>

          <button
            type="button"
            onClick={onToggle}
            className="mt-2 hidden w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-[#858980] transition-colors hover:bg-[#eeeee8] hover:text-[#292e28] lg:flex dark:hover:bg-[#292e29] dark:hover:text-[#f0f0e9]"
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
