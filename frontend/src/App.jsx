import { useCallback, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import Message from "./components/Message";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProjectsPage from "./pages/ProjectsPage";
import TeamsPage from "./pages/TeamsPage";
import ProjectTasksPage from "./pages/ProjectTasksPage";
import { clearSession, getSession, saveSession } from "./session";

export default function App() {
  const [session, setSession] = useState(getSession);
  const [notice, setNotice] = useState("");

  function handleLogin(newSession) {
    saveSession(newSession);
    setSession(newSession);
    setNotice("");
  }

  function handleLogout() {
    clearSession();
    setSession(null);
  }

  const handleSessionExpired = useCallback(() => {
    clearSession();
    setSession(null);
    setNotice("A sessão terminou. Inicia sessão novamente.");
  }, []);

  if (!session) {
    return (
      <main className="narrow">
        <h1>Gestão de projetos</h1>
        <Message type="error" text={notice} />
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
          <Route path="/register" element={<RegisterPage onLogin={handleLogin} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    );
  }

  return (
    <>
      <header>
        <strong>Gestão de projetos</strong>
        <nav aria-label="Navegação principal">
          <Link to="/projects">Projetos</Link>
          <Link to="/teams">Equipas</Link>
        </nav>
        <span>{session.user.name}{session.user.role === "ADMIN" && " (administrador)"}</span>
        <button className="secondary" onClick={handleLogout}>Sair</button>
      </header>
      <main>
        <Routes>
          <Route path="/projects" element={<ProjectsPage user={session.user} onSessionExpired={handleSessionExpired} />} />
          <Route path="/projects/:projectId/tasks" element={<ProjectTasksPage user={session.user} onSessionExpired={handleSessionExpired} />} />
          <Route path="/teams" element={<TeamsPage user={session.user} onSessionExpired={handleSessionExpired} />} />
          <Route path="*" element={<Navigate to="/projects" replace />} />
        </Routes>
      </main>
    </>
  );
}
