// src/pages/Register.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .register-root {
    min-height: 100vh;
    background: #080c10;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow: hidden;
  }

  .register-root::before {
    content: '';
    position: absolute;
    top: -200px; left: 50%;
    transform: translateX(-50%);
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(0,133,255,0.06) 0%, transparent 65%);
    pointer-events: none;
  }

  .register-card {
    background: #0d1117;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 20px;
    padding: 44px;
    width: 100%;
    max-width: 440px;
    position: relative;
    z-index: 1;
  }

  .register-logo {
    display: flex; align-items: center; gap: 12px;
    margin-bottom: 32px; justify-content: center;
  }

  .register-logo-icon {
    width: 42px; height: 42px;
    background: linear-gradient(135deg, #00d296, #00a8ff);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 24px rgba(0,210,150,0.3);
  }

  .register-logo-title { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 700; color: #fff; line-height: 1; }
  .register-logo-sub { font-size: 10px; color: rgba(255,255,255,0.3); letter-spacing: 0.12em; text-transform: uppercase; margin-top: 3px; }

  .register-heading { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 6px; text-align: center; }
  .register-sub { font-size: 13px; color: rgba(255,255,255,0.3); text-align: center; margin-bottom: 28px; }

  .register-field { margin-bottom: 14px; }
  .register-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 7px; display: block; }

  .register-input-wrap { position: relative; }
  .register-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.25); display: flex; align-items: center; pointer-events: none; }

  .register-input {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    padding: 12px 14px 12px 40px;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: rgba(255,255,255,0.8);
    outline: none;
    transition: border-color 0.18s, box-shadow 0.18s;
    box-sizing: border-box;
  }

  .register-input::placeholder { color: rgba(255,255,255,0.2); }
  .register-input:focus { border-color: rgba(0,133,255,0.4); box-shadow: 0 0 0 3px rgba(0,133,255,0.08); }

  .register-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .register-btn {
    width: 100%;
    background: linear-gradient(135deg, #0085ff, #0055cc);
    border: none; border-radius: 10px;
    padding: 13px;
    font-size: 14px; font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    color: #fff; cursor: pointer;
    margin-top: 8px;
    transition: opacity 0.18s, transform 0.18s;
    letter-spacing: 0.02em;
  }

  .register-btn:hover { opacity: 0.88; transform: translateY(-1px); }
  .register-btn:active { transform: translateY(0); }
  .register-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .register-error {
    background: rgba(255,92,92,0.08);
    border: 1px solid rgba(255,92,92,0.2);
    border-radius: 8px; padding: 10px 14px;
    font-size: 13px; color: #ff5c5c;
    margin-bottom: 14px; text-align: center;
  }

  .register-success {
    background: rgba(0,210,150,0.08);
    border: 1px solid rgba(0,210,150,0.2);
    border-radius: 8px; padding: 10px 14px;
    font-size: 13px; color: #00d296;
    margin-bottom: 14px; text-align: center;
    display: flex; align-items: center; gap: 8px; justify-content: center;
  }

  .register-divider { height: 1px; background: rgba(255,255,255,0.05); margin: 22px 0; }

  .register-login { text-align: center; font-size: 13px; color: rgba(255,255,255,0.3); }
  .register-login a { color: #00d296; text-decoration: none; font-weight: 500; cursor: pointer; }
  .register-login a:hover { text-decoration: underline; }

  .spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.6s linear infinite; margin-right: 8px; vertical-align: middle; }
  @keyframes spin { to { transform: rotate(360deg); } }

  .role-select {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    padding: 12px 14px 12px 40px;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: rgba(255,255,255,0.7);
    outline: none;
    transition: border-color 0.18s;
    box-sizing: border-box;
    appearance: none;
    cursor: pointer;
  }
  .role-select:focus { border-color: rgba(0,133,255,0.4); box-shadow: 0 0 0 3px rgba(0,133,255,0.08); }
  .role-select option { background: #161b22; color: #fff; }
`;

export default function Register({ onNavigateLogin }) {
  const [form, setForm] = useState({
    companyName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "manager",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    setLoading(true);
    try {
      await authAPI.register(form.companyName, form.email, form.password);
      setSuccess(true);
      setTimeout(() => onNavigateLogin?.(), 2000);
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{style}</style>
      <div className="register-root">
        <div className="register-card">

          {/* Logo */}
          <div className="register-logo">
            <div className="register-logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <div>
              <div className="register-logo-title">Energy AI</div>
              <div className="register-logo-sub">Management Platform</div>
            </div>
          </div>

          <div className="register-heading">Create account</div>
          <div className="register-sub">Start monitoring your energy today</div>

          {error && <div className="register-error">{error}</div>}
          {success && (
            <div className="register-success">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Account created! Redirecting to login…
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Company */}
            <div className="register-field">
              <label className="register-label">Company Name</label>
              <div className="register-input-wrap">
                <div className="register-input-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <input className="register-input" type="text" placeholder="Acme Corp" value={form.companyName} onChange={set("companyName")} required />
              </div>
            </div>

            {/* Email */}
            <div className="register-field">
              <label className="register-label">Email</label>
              <div className="register-input-wrap">
                <div className="register-input-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <input className="register-input" type="email" placeholder="your@email.com" value={form.email} onChange={set("email")} required />
              </div>
            </div>

            {/* Password row */}
            <div className="register-row">
              <div className="register-field">
                <label className="register-label">Password</label>
                <div className="register-input-wrap">
                  <div className="register-input-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <input className="register-input" type="password" placeholder="••••••••" value={form.password} onChange={set("password")} required />
                </div>
              </div>
              <div className="register-field">
                <label className="register-label">Confirm</label>
                <div className="register-input-wrap">
                  <div className="register-input-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <input className="register-input" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={set("confirmPassword")} required />
                </div>
              </div>
            </div>

            {/* Role */}
            <div className="register-field">
              <label className="register-label">Role</label>
              <div className="register-input-wrap">
                <div className="register-input-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <select className="role-select" value={form.role} onChange={set("role")}>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <button className="register-btn" type="submit" disabled={loading || success}>
              {loading && <span className="spinner" />}
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="register-divider" />
          <div className="register-login">
            Already have an account?{" "}
            <a onClick={onNavigateLogin}>Sign in</a>
          </div>

        </div>
      </div>
    </>
  );
}