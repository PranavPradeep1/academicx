import React from "react";
import { useNavigate } from "react-router-dom";
import { clearSession } from "../api/client.js";

export default function Navbar({ title, userName }) {
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    navigate("/login");
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-brand-700">AcademicX</h1>
          <p className="text-xs text-slate-500">{title}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600 hidden sm:inline">{userName}</span>
          <button
            onClick={handleLogout}
            className="text-sm px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
