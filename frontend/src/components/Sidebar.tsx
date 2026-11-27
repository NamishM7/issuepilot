
import {
  LayoutDashboard,
  CircleDot,
  ChartNoAxesCombined,
  Tags,
  RefreshCw,
  Settings,
  GitBranch,
  Bot,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "Issues", path: "/issues", icon: CircleDot },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "Labels", path: "/labels", icon: Tags },
  { name: "Sync History", path: "/sync-history", icon: RefreshCw },
];

function Sidebar() {
  return (
    <aside
      className="d-flex flex-column text-white p-3"
      style={{
        width: "250px",
        minHeight: "100vh",
        backgroundColor: "#171923",
        flexShrink: 0,
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-5 px-2">
        <Bot size={30} color="#8b5cf6" />
        <h4 className="mb-0 fw-bold">IssuePilot</h4>
      </div>

      <small className="text-secondary px-2 mb-3">
        WORKSPACE
      </small>

      <nav className="nav flex-column gap-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `nav-link d-flex align-items-center gap-3 ${
                  isActive ? "text-white" : "text-secondary"
                }`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? "#37304f" : "transparent",
                borderRadius: "8px",
                padding: "12px",
              })}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto">
        <hr className="border-secondary" />

        <div className="nav-link text-secondary d-flex align-items-center gap-3 p-2">
          <Settings size={19} />
          Settings
        </div>

        <div className="d-flex align-items-center gap-2 mt-4 px-2">
          <GitBranch size={20} />
          <small className="text-secondary">
            GitHub Integration
          </small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
