import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import "./Auth.css";

function AuthBrand() {
  return (
    <div className="auth-brand">
      <span className="auth-brand-mark" aria-hidden="true" />
      <span>TIMO</span>
    </div>
  );
}

function AuthShowcase() {
  return (
    <aside className="auth-showcase auth-showcase-register">
      <div className="auth-showcase-content">
        <div className="auth-showcase-copy">
          <span className="auth-eyebrow">A BETTER WAY TO ORGANIZE</span>
          <h2>Everything for today, in one calm view.</h2>
          <p>Mulai atur kelas, tugas, dan aktivitasmu tanpa merasa kewalahan.</p>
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
          <span>Add your first schedule in under a minute.</span>
        </div>
      </div>
      <div className="auth-orbit auth-orbit-one" />
      <div className="auth-orbit auth-orbit-two" />
    </aside>
  );
}

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak sesuai.");
      return;
    }

    setLoading(true);

    try {
      const result = await registerUser({ name, email, password });
      setSuccess(result.message || "Register berhasil!");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page auth-page-register">
      <section className="auth-card auth-card-register">
        <div className="auth-form-panel">
          <div className="auth-form-inner">
            <AuthBrand />

            <header className="auth-heading">
              <span className="auth-kicker">GET STARTED WITH TIMO</span>
              <h1>Create your account</h1>
              <p>Start organizing your classes and tasks.</p>
            </header>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-form-group">
                <label htmlFor="register-name">Full name</label>
                <input
                  id="register-name"
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="auth-form-group">
                <label htmlFor="register-email">Email</label>
                <input
                  id="register-email"
                  type="email"
                  placeholder="name@campus.ac.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-form-group">
                <label htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="auth-form-group">
                <label htmlFor="register-confirm-password">Confirm password</label>
                <input
                  id="register-confirm-password"
                  type="password"
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && <p className="auth-message auth-error" role="alert">{error}</p>}
              {success && <p className="auth-message auth-success" role="status">{success}</p>}

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>

        <AuthShowcase />
      </section>
    </main>
  );
}
