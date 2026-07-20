// src/App.jsx
import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import IoTDevices from "./pages/IoTDevices";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import Team from "./pages/Team";
import Sidebar from "./components/Sidebar";
import AI from "./pages/AI";
import Topbar from "./components/Topbar";

const pages = {
  Dashboard,
  Analytics,
  "IoT Devices": IoTDevices,
  Reports,
  "Intelligence IA": AI, 
  Profile,
  Team,
};

function AppContent() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState("Dashboard");
  const [authView, setAuthView] = useState("login"); // "login" | "register"

  // Loading spinner
  if (loading) {
    return (
      <div style={{
        minHeight: "100vh", background: "#080c10",
        display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        <div style={{
          width: "36px", height: "36px",
          border: "3px solid rgba(0,210,150,0.15)",
          borderTopColor: "#00d296",
          borderRadius: "50%",
          animation: "spin 0.7s linear infinite"
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Not logged in → Login or Register
  if (!user) {
    if (authView === "register") {
      return <Register onNavigateLogin={() => setAuthView("login")} />;
    }
    return <Login onNavigateRegister={() => setAuthView("register")} />;
  }

  // Guard: non-admins cannot access Team page
  let safePage = activePage;
  if (activePage === "Team" && user.role !== "admin") {
    safePage = "Dashboard";
  }

  const PageComponent = pages[safePage] || Dashboard;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#080c10" }}>
      <Sidebar activePage={safePage} onNavigate={setActivePage} user={user} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Topbar user={user} activePage={safePage} onNavigate={setActivePage} />
        <div style={{ flex: 1, overflowY: "auto" }}>
          <PageComponent />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}