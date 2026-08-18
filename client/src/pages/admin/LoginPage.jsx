import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api.js";

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const data = await api.login(username, password);
      onLogin(data.user);
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-8 w-full max-w-sm"
      >
        <p className="text-shingle-500 font-display uppercase tracking-[0.2em] text-sm mb-1">
          Northline Roofing
        </p>
        <h1 className="font-display text-2xl font-semibold mb-6">
          Owner Panel Login
        </h1>

        <div className="flex flex-col gap-4">
          <input
            required
            autoFocus
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-shingle-500"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-shingle-500"
          />
        </div>

        {error && <p className="text-brick-600 text-sm mt-4">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-6 py-3 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-60"
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
