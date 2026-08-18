import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api.js";
import ConfigEditor from "../../components/owner/ConfigEditor.jsx";
import LeadsTable from "../../components/owner/LeadsTable.jsx";

export default function DashboardPage({ user, onLogout }) {
  const [tab, setTab] = useState("leads"); // leads | config
  const navigate = useNavigate();

  async function handleLogout() {
    await api.logout();
    onLogout();
    navigate("/admin/login");
  }

  return (
    <main className="min-h-screen bg-chalk">
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-shingle-400 font-display uppercase tracking-[0.2em] text-xs">
            Northline Roofing
          </p>
          <h1 className="font-display text-xl font-semibold">Owner Panel</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-300 hidden sm:inline">
            Signed in as {user?.display_name || user?.username}
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm"
          >
            Log out
          </button>
        </div>
      </header>

      <nav className="px-6 pt-6 flex gap-2">
        <TabButton active={tab === "leads"} onClick={() => setTab("leads")}>
          Leads
        </TabButton>
        <TabButton active={tab === "config"} onClick={() => setTab("config")}>
          Pricing & Questions
        </TabButton>
      </nav>

      <div className="p-6 max-w-5xl mx-auto">
        {tab === "leads" ? <LeadsTable /> : <ConfigEditor />}
      </div>
    </main>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-t-lg font-medium text-sm transition ${
        active
          ? "bg-white text-slate-900"
          : "text-slate-500 hover:text-slate-700"
      }`}
    >
      {children}
    </button>
  );
}
