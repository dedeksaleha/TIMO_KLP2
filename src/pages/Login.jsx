import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function AuthBrand() {
  return (
    <div className="auth-brand">
      <span className="auth-brand-mark" aria-hidden="true" />
      <span>TIMO</span>
    </div>
  );
}

function AuthShowcase({ register = false }) {
  return (
    <aside className="auth-showcase">
      <div className="auth-showcase-content">
        <div className="auth-showcase-copy">
          <span className="auth-eyebrow">TIME MANAGEMENT ORGANIZER</span>
          <h2>
            {register
              ? "Everything for today, in one calm view."
              : "Plan your day. Never miss a deadline."}
          </h2>
          <p>
            {register
              ? "Mulai susun jadwal dan tugasmu dalam satu tempat."
              : "Jadwal dan pengingatmu, lebih mudah diatur dalam satu tempat."}
          </p>
        </div>

        <div className="auth-preview" aria-label="Contoh jadwal harian">
          <div className="auth-preview-row">
            <span className="auth-preview-dot blue" />
            <time>08:00 AM</time>
            <strong>Class: Information Retrieval</strong>
          </div>
          <div className="auth-preview-row offset">
            <span className="auth-preview-dot purple" />
            <time>10:30 AM</time>
            <strong>Team Meeting: TIMO Project</strong>
          </div>
          <div className="auth-preview-row">
            <span className="auth-preview-dot lime" />
            <time>01:00 PM</time>
            <strong>Progress Report</strong>
          </div>
        </div>

        <div className="auth-showcase-footer">
          <span className="auth-footer-line" />
          <span>{register ? "Your day, thoughtfully organized." : "Make space for what matters today."}</span>
        </div>
      </div>
      <div className="auth-orbit auth-orbit-one" />
      <div className="auth-orbit auth-orbit-two" />
    </aside>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-form-panel">
          <div className="auth-form-inner">
            <AuthBrand />

            <header className="auth-heading">
              <span className="auth-kicker">WELCOME BACK</span>
              <h1>Welcome back</h1>
              <p>Sign in to see today’s schedule and reminders.</p>
            </header>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-form-group">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="name@campus.ac.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-form-group">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && <p className="auth-message auth-error" role="alert">{error}</p>}

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="auth-switch">
              Don’t have an account? <Link to="/register">Create one</Link>
            </p>
          </div>
        </div>

        <AuthShowcase />
      </section>
    </main>
  );
}
