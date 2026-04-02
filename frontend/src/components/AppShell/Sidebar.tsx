import { NavLink } from "react-router-dom";
import {
  FlaskConical,
  Database,
  GitBranch,
  Brain,
  Beaker,
  FileOutput,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAppStore } from "@/store";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: FlaskConical, label: "Investigations" },
  { to: "/sources", icon: Database, label: "Evidence Sources" },
  { to: "/graph", icon: GitBranch, label: "Graph" },
  { to: "/reasoning", icon: Brain, label: "Reasoning Traces" },
  { to: "/experiments", icon: Beaker, label: "Experiments" },
  { to: "/export", icon: FileOutput, label: "Exports" },
];

export function Sidebar() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggle = useAppStore((s) => s.toggleSidebar);

  return (
    <aside
      className={cn(
        "h-full border-r border-border bg-bg-secondary flex flex-col shrink-0 transition-all duration-200",
        collapsed ? "w-14" : "w-48"
      )}
    >
      <nav className="flex-1 py-3 space-y-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-2 text-xs transition-colors",
                isActive
                  ? "text-accent bg-accent-muted border-r-2 border-accent"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
              )
            }
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border py-2">
        <NavLink
          to="/settings"
          className="flex items-center gap-3 px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors"
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
        <button
          onClick={toggle}
          className="flex items-center gap-3 px-4 py-2 text-xs text-text-muted hover:text-text-secondary w-full transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
