import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  createProject,
  deleteProject,
  getProjects,
  getTeams,
  updateProject
} from "../api";
import Field from "../components/Field";
import Message from "../components/Message";
import ProjectItem from "../components/ProjectItem";

export default function ProjectsPage({ user, onSessionExpired }) {
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [status, setStatus] = useState("loading");
  const [newName, setNewName] = useState("");
  const [teamId, setTeamId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const isAdmin = user.role === "ADMIN";

  useEffect(() => { loadProjects(); }, []);

  function showError(err) {
    if (err.status === 401) onSessionExpired();
    else setError(err.message);
  }

  async function loadProjects() {
    setStatus("loading");
    setError("");
    try {
      const [projectData, teamData] = await Promise.all([getProjects(), getTeams()]);
      setProjects(projectData);
      setTeams(teamData);
      setStatus("ready");
    } catch (err) {
      setStatus("error");
      showError(err);
    }
  }

  async function save(action, successMessage) {
    setSaving(true); setError(""); setSuccess("");
    try {
      await action();
      const [projectData, teamData] = await Promise.all([getProjects(), getTeams()]);
      setProjects(projectData); setTeams(teamData);
      setSuccess(successMessage);
      return true;
    } catch (err) { showError(err); return false; }
    finally { setSaving(false); }
  }

  async function handleCreate(event) {
    event.preventDefault();
    const created = await save(() => createProject(newName.trim(), teamId ? Number(teamId) : null), "Projeto criado.");
    if (created) { setNewName(""); setTeamId(""); }
  }

  function handleRename(id, name) { return save(() => updateProject(id, name), "Projeto atualizado."); }
  function handleDelete(id) { return save(() => deleteProject(id), "Projeto eliminado."); }

  return (
    <>
      <h1>{isAdmin ? "Todos os projetos" : "Os meus projetos"}</h1>
      <form className="inline project-form" onSubmit={handleCreate}>
        <Field label="Novo projeto" maxLength={100} value={newName} onChange={setNewName} />
        <label>Equipa (opcional)
          <select value={teamId} onChange={(event) => setTeamId(event.target.value)}>
            <option value="">Sem equipa</option>
            {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
          </select>
        </label>
        <button disabled={saving || !newName.trim()}>Criar projeto</button>
      </form>
      <p className="muted">Os projetos associados a uma equipa ficam disponíveis aos respetivos membros.</p>
      <Message type="error" text={error} />
      <Message type="success" text={success} />
      {status === "loading" && <p>A carregar projetos...</p>}
      {status === "error" && <button className="secondary" onClick={loadProjects}>Tentar novamente</button>}
      {status === "ready" && projects.length === 0 && <p>Ainda não existem projetos. Cria o primeiro no formulário acima.</p>}
      {status === "ready" && projects.length > 0 && (
        <ul>
          {projects.map((project) => (
            <ProjectItem
              key={project.id}
              project={project}
              showOwner={isAdmin}
              disabled={saving}
              onRename={handleRename}
              onDelete={handleDelete}
            >
              <Link className="button-link" to={`/projects/${project.id}/tasks`}>Tarefas</Link>
            </ProjectItem>
          ))}
        </ul>
      )}
    </>
  );
}
