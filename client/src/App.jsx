import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import EstimatorPage from "./pages/EstimatorPage.jsx";
import LoginPage from "./pages/admin/LoginPage.jsx";
import DashboardPage from "./pages/admin/DashboardPage.jsx";
import { api } from "./services/api.js";

export default function App() {
  const [authState, setAuthState] = useState("checking"); // checking | authed | anon
  const [user, setUser] = useState(null);

  useEffect(() => {
    api
      .me()
      .then((data) => {
        setUser(data.owner);
        setAuthState("authed");
      })
      .catch(() => setAuthState("anon"));
  }, []);

  return (
    <Routes>
      <Route path="/" element={<EstimatorPage />} />

      <Route
        path="/admin/login"
        element={
          authState === "authed" ? (
            <Navigate to="/admin" replace />
          ) : (
            <LoginPage
              onLogin={(u) => {
                setUser(u);
                setAuthState("authed");
              }}
            />
          )
        }
      />

      <Route
        path="/admin"
        element={
          authState === "checking" ? (
            <div className="min-h-screen flex items-center justify-center text-slate-500">
              Checking session…
            </div>
          ) : authState === "authed" ? (
            <DashboardPage user={user} onLogout={() => setAuthState("anon")} />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
