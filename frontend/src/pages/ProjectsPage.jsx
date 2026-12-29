import { useEffect, useState } from "react";
import { createProject, deleteProject, getProjects, updateProject } from "../api";
import Field from "../components/Field";
import Message from "../components/Message";
import ProjectItem from "../components/ProjectItem";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading", "error" ou "ready"
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    setStatus("loading");
    setError("");

    try {
      setProjects(await getProjects());
      setStatus("ready");
    } catch (err) {
      setStatus("error");
      setError(err.message);
    }
  }

  // Executa uma alteração (criar, editar ou eliminar) e volta a pedir a lista à API.
  // Devolve true se a alteração foi feita.
  async function save(action, successMessage) {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await action();
      setProjects(await getProjects());
      setSuccess(successMessage);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    const created = await save(() => createProject(newName.trim()), "Projeto criado.");

    if (created) {
      setNewName("");
    }
  }

  function handleRename(id, name) {
    return save(() => updateProject(id, name), "Projeto atualizado.");
  }

  function handleDelete(id) {
    return save(() => deleteProject(id), "Projeto eliminado.");
  }

  return (
    <>
      <h1>Projetos</h1>

      <form className="inline" onSubmit={handleCreate}>
        <Field label="Novo projeto" maxLength={100} value={newName} onChange={setNewName} />
        <button disabled={saving}>Criar projeto</button>
      </form>

      <Message type="error" text={error} />
      <Message type="success" text={success} />

      {status === "loading" && <p>A carregar projetos...</p>}

      {status === "error" && (
        <button className="secondary" onClick={loadProjects}>Tentar novamente</button>
      )}

      {status === "ready" && projects.length === 0 && (
        <p>Ainda não existem projetos. Cria o primeiro no formulário acima.</p>
      )}

      {status === "ready" && projects.length > 0 && (
        <ul>
          {projects.map((project) => (
            <ProjectItem
              key={project.id}
              project={project}
              disabled={saving}
              onRename={handleRename}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </>
  );
}
