// src/pages/Login.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .login-root {
    min-height: 100vh;
    background: #080c10;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow: hidden;
  }

  .login-root::before {
    content: '';
    position: absolute;
    top: -200px; left: 50%;
    transform: translateX(-50%);
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(0,210,150,0.06) 0%, transparent 65%);
    pointer-events: none;
  }

  .login-card {
    background: #0d1117;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 20px;
    padding: 48px 44px;
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 1;
  }

  .login-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 36px;
    justify-content: center;
  }

  .login-logo-icon {
    width: 42px; height: 42px;
    background: linear-gradient(135deg, #00d296, #00a8ff);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 24px rgba(0,210,150,0.35);
  }

  .login-logo-text { text-align: left; }
  .login-logo-title { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 700; color: #fff; line-height: 1; }
  .login-logo-sub { font-size: 10px; color: rgba(255,255,255,0.3); letter-spacing: 0.12em; text-transform: uppercase; margin-top: 3px; }

  .login-heading { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 6px; text-align: center; }
  .login-sub { font-size: 13px; color: rgba(255,255,255,0.3); text-align: center; margin-bottom: 32px; }

  .login-field { margin-bottom: 16px; }
  .login-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 8px; display: block; }

  .login-input-wrap { position: relative; }
  .login-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.25); display: flex; align-items: center; }

  .login-input {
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

  .login-input::placeholder { color: rgba(255,255,255,0.2); }
  .login-input:focus { border-color: rgba(0,210,150,0.4); box-shadow: 0 0 0 3px rgba(0,210,150,0.08); }

  .login-btn {
    width: 100%;
    background: linear-gradient(135deg, #00d296, #00a87a);
    border: none;
    border-radius: 10px;
    padding: 13px;
    font-size: 14px;
    font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    color: #fff;
    cursor: pointer;
    margin-top: 8px;
    transition: opacity 0.18s, transform 0.18s;
    letter-spacing: 0.02em;
  }

  .login-btn:hover { opacity: 0.88; transform: translateY(-1px); }
  .login-btn:active { transform: translateY(0); }
  .login-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .login-error {
    background: rgba(255,92,92,0.08);
    border: 1px solid rgba(255,92,92,0.2);
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 13px;
    color: #ff5c5c;
    margin-bottom: 16px;
    text-align: center;
  }

  .login-divider { height: 1px; background: rgba(255,255,255,0.05); margin: 24px 0; }

  .login-register {
    text-align: center;
    font-size: 13px;
    color: rgba(255,255,255,0.3);
  }

  .login-register a {
    color: #00d296;
    text-decoration: none;
    font-weight: 500;
    cursor: pointer;
  }

  .login-register a:hover { text-decoration: underline; }

  .spinner {
    display: inline-block;
    width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
    margin-right: 8px;
    vertical-align: middle;
  }

  @keyframes spin { to { transform: rotate(360deg); } }
`;

export default function Login({ onNavigateRegister }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{style}</style>
      <div className="login-root">
        <div className="login-card">
          <div className="login-logo">
            <div className="login-logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <div className="login-logo-text">
              <div className="login-logo-title">Energy AI</div>
              <div className="login-logo-sub">Management Platform</div>
            </div>
          </div>

          <div className="login-heading">Welcome back</div>
          <div className="login-sub">Sign in to your dashboard</div>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label className="login-label">Email</label>
              <div className="login-input-wrap">
                <div className="login-input-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <input
                  className="login-input"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label className="login-label">Password</label>
              <div className="login-input-wrap">
                <div className="login-input-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <input
                  className="login-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button className="login-btn" type="submit" disabled={loading}>
              {loading && <span className="spinner" />}
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="login-divider" />
          <div className="login-register">
            No account yet?{" "}
            <a onClick={onNavigateRegister}>Create one</a>
          </div>
        </div>
      </div>
    </>
  );
}