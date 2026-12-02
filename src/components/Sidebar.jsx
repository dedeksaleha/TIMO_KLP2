
import { useState } from "react";
import {
  LayoutDashboard,
  Bell,
  CalendarDays,
  LogOut,
  ChevronDown,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const menus = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "schedule", label: "Schedule", icon: CalendarDays },
  { id: "reminder", label: "Reminder", icon: Bell },
];

export default function Sidebar({ activePage, onNavigate }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U";

  function openLogoutConfirmation() {
    setProfileOpen(false);
    setLogoutError("");
    setConfirmLogout(true);
  }

  async function handleLogout() {
    try {
      setIsLoggingOut(true);
      setLogoutError("");

      await logout();

      setConfirmLogout(false);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout gagal:", error);
      setLogoutError("Gagal keluar dari akun. Silakan coba lagi.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <button
          className="brand"
          type="button"
          onClick={() => onNavigate("dashboard")}
          aria-label="TIMO - Dashboard"
        >
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">TIMO</span>
        </button>

        <nav className="topbar-nav" aria-label="Navigasi utama">
          {menus.map((menu) => {
            const Icon = menu.icon;
            const isActive = activePage === menu.id;

            return (
              <button
                key={menu.id}
                type="button"
                className={`nav-link${isActive ? " active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => onNavigate(menu.id)}
              >
                <Icon size={16} strokeWidth={2} />
                <span>{menu.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="profile-area">
          <button
            className="profile-trigger"
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
            aria-label="Menu profil"
          >
            <span className="profile-initials">{initials}</span>
            <ChevronDown size={14} />
          </button>

          {profileOpen && (
            <div className="profile-menu">
              <div className="profile-menu-user">
                <strong>{user?.name || "Pengguna TIMO"}</strong>
                <span>{user?.email || "Akun kamu"}</span>
              </div>

              <button
                type="button"
                onClick={openLogoutConfirmation}
              >
                <LogOut size={16} />
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>

      {confirmLogout && (
        <div
          className="logout-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isLoggingOut
            ) {
              setConfirmLogout(false);
            }
          }}
        >
          <div
            className="logout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
          >
            <button
              className="logout-modal-close"
              type="button"
              onClick={() => setConfirmLogout(false)}
              disabled={isLoggingOut}
              aria-label="Tutup"
            >
              <X size={18} />
            </button>

            <div className="logout-modal-icon">
              <LogOut size={25} />
            </div>

            <h2 id="logout-title">Keluar dari Akun?</h2>

            <p>
              Apakah kamu yakin ingin keluar dari akun TIMO?
              Kamu perlu login kembali untuk mengakses akunmu.
            </p>

            {logoutError && (
              <div className="logout-error">
                {logoutError}
              </div>
            )}

            <div className="logout-modal-actions">
              <button
                className="logout-cancel-btn"
                type="button"
                onClick={() => setConfirmLogout(false)}
                disabled={isLoggingOut}
              >
                Batal
              </button>

              <button
                className="logout-confirm-btn"
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut size={15} />
                {isLoggingOut ? "Memproses..." : "Ya, Keluar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
