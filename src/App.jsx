
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Reminder from "./pages/Reminder";
import Schedule from "./pages/Schedule";
import Login from "./pages/Login";
import Register from "./pages/Register";

import "./App.css";

// Layout halaman utama TIMO
function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const activePage = location.pathname.replace("/", "") || "dashboard";

  const pages = {
    dashboard: <Dashboard />,
    reminder: <Reminder />,
    schedule: <Schedule />,
  };

  function handleNavigate(page) {
    navigate(`/${page}`);
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      <main className="main-content">
        {pages[activePage] || <Navigate to="/dashboard" replace />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Halaman publik */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Halaman yang membutuhkan login */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<MainLayout />} />
            <Route path="/reminder" element={<MainLayout />} />
            <Route path="/schedule" element={<MainLayout />} />
          </Route>

          {/* Halaman tidak ditemukan */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
