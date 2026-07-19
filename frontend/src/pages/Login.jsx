import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import client, { saveSession } from "../api/client.js";

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await client.post("/auth/login", { username, password, role });
      saveSession(data.token, data.user);
      navigate(role === "student" ? "/student" : "/faculty");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoRole) {
    setRole(demoRole);
    if (demoRole === "student") {
      setUsername("student1");
      setPassword("student123");
    } else {
      setUsername("faculty1");
      setPassword("faculty123");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-slate-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-brand-700">AcademicX</h1>
          <p className="text-slate-500 mt-1">Student Academic Dashboard & AI Question Paper Generator</p>
        </div>

        <div className="flex bg-slate-100 rounded-lg p-1 mb-6">
          {["student", "faculty"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition ${
                role === r ? "bg-brand-500 text-white shadow" : "text-slate-600"
              }`}
            >
              {r} login
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder={role === "student" ? "student1" : "faculty1"}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : `Sign in as ${role}`}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          <p className="mb-2">Demo credentials (seeded in SQLite):</p>
          <div className="flex justify-center gap-2">
            <button
              onClick={() => fillDemo("student")}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              type="button"
            >
              Fill student demo
            </button>
            <button
              onClick={() => fillDemo("faculty")}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              type="button"
            >
              Fill faculty demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
