
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Tunggu sampai pemeriksaan session selesai
  if (loading) {
    return <p>Memeriksa sesi login...</p>;
  }

  // Jika belum login, arahkan ke halaman Login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Jika sudah login, izinkan membuka halaman
  return <Outlet />;
}
