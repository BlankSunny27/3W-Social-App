import React from "react";
import { useState } from "react";
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  UserRound,
  Sparkles,
  Moon,
  Sun,
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Dark mode is enabled by default
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("3w-theme") !== "light",
  );

  const { authenticate } = useAuth();
  const signup = mode === "signup";

  const toggleTheme = () => {
    setDarkMode((current) => {
      const next = !current;
      localStorage.setItem("3w-theme", next ? "dark" : "light");
      return next;
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      authenticate(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className={`auth-screen ${darkMode ? "auth-dark" : "auth-light"}`}>
      <button
        type="button"
        className="auth-theme-toggle"
        onClick={toggleTheme}
        title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      >
        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        <span>{darkMode ? "Light mode" : "Dark mode"}</span>
      </button>

      <section className="auth-visual">
        <div className="brand brand-light">
          <span className="brand-mark">3W</span>
          <span>
            social<span className="brand-dot">.</span>
          </span>
        </div>

        <div className="visual-content">
          <div className="eyebrow">
            <Sparkles size={14} /> A COMMUNITY THAT MOVES YOU
          </div>

          <h1>
            Good things
            <br />
            happen when
            <br />
            <em>we connect.</em>
          </h1>

          <p>
            Share your moments, exchange ideas, and find your people — all in
            one welcoming space.
          </p>

          <div className="visual-orbit">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit-center">3W</div>
            <span className="orbit-tag tag-one">Ideas</span>
            <span className="orbit-tag tag-two">People</span>
            <span className="orbit-tag tag-three">Stories</span>
          </div>
        </div>

        <div className="visual-footer">
          YOUR SPACE. YOUR PEOPLE. YOUR STORY.
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-box">
          <div className="mobile-brand brand">
            <span className="brand-mark">3W</span>
            <span>
              social<span className="brand-dot">.</span>
            </span>
          </div>

          <span className="form-kicker">
            {signup ? "JOIN THE COMMUNITY" : "WELCOME BACK"}
          </span>

          <h2>{signup ? "Create your account" : "Sign in to your space"}</h2>

          <p className="form-subtitle">
            {signup
              ? "A few details and you're part of the conversation."
              : "Your community is just a sign-in away."}
          </p>

          <form onSubmit={submit} className="auth-form">
            {signup && (
              <label>
                <span>Your name</span>
                <div className="input-wrap">
                  <UserRound size={18} />
                  <input
                    required
                    minLength="2"
                    maxLength="30"
                    placeholder="e.g. Sunny Patel"
                    value={form.username}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                  />
                </div>
              </label>
            )}

            <label>
              <span>Email address</span>
              <div className="input-wrap">
                <Mail size={18} />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </label>

            <label>
              <span>Password</span>
              <div className="input-wrap">
                <LockKeyhole size={18} />
                <input
                  type="password"
                  required
                  minLength="8"
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>
            </label>

            {error && <div className="form-error">{error}</div>}

            <button className="primary-button auth-submit" disabled={busy}>
              {busy ? "Please wait..." : signup ? "Create account" : "Sign in"}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="switch-auth">
            {signup ? "Already have an account?" : "New to 3W Social?"}{" "}
            <button
              onClick={() => {
                setMode(signup ? "login" : "signup");
                setError("");
              }}
            >
              {signup ? "Sign in" : "Create an account"}
            </button>
          </p>

          <div className="secure-note">
            <LockKeyhole size={13} /> Your account details are securely
            protected.
          </div>
        </div>

        <footer className="auth-copyright">
          © 2026 3W Social · Made for meaningful connections
        </footer>
      </section>
    </main>
  );
}
