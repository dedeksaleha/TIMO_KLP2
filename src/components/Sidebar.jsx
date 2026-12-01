
import {
  LayoutDashboard,
  Bell,
  CalendarDays,
  LogOut,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const menus = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "reminder", label: "Reminder", icon: Bell },
  { id: "schedule", label: "Schedule", icon: CalendarDays },
];

export default function Sidebar({ activePage, onNavigate }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout gagal:", error);
    }
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <h2>TIMO</h2>
        <p>Time Management Organizer</p>
      </div>

      <nav className="sidebar-menu">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <button
              key={menu.id}
              className={
                activePage === menu.id ? "menu active" : "menu"
              }
              onClick={() => onNavigate(menu.id)}
            >
              <Icon size={19} />
              <span>{menu.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-logout">
        {user && <p>{user.name}</p>}

        <button className="menu" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
