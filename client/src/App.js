// ============================================================
// PharmaFlow – App Root Component
// Sets up routing, dark mode, and global layout
// ============================================================
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Reorder from "./pages/Reorder";

export default function App() {
  // ── Dark mode state (persisted to localStorage) ──────────
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("pharmaflow-dark");
    if (saved !== null) return saved === "true";
    // Default: respect OS preference
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("pharmaflow-dark", String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((d) => !d);

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/reorder" element={<Reorder />} />
            {/* Catch-all */}
            <Route
              path="*"
              element={
                <div className="flex flex-col items-center justify-center h-64 gap-4 text-slate-400">
                  <span className="text-5xl">404</span>
                  <p className="text-base">Page not found</p>
                  <a href="/" className="btn-primary">Go to Dashboard</a>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
