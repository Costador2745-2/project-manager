import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  createTask,
  deleteTask,
  getProject,
  getProjectTasks,
  updateTask
} from "../api";
import { connectRealtime } from "../realtime";
import Field from "../components/Field";
import Message from "../components/Message";

const STATUS_LABELS = { TODO: "Por fazer", IN_PROGRESS: "Em curso", DONE: "Concluída" };
const PRIORITY_LABELS = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta" };

export default function ProjectTasksPage({ user, onSessionExpired }) {
  const { projectId: rawProjectId } = useParams();
  const projectId = Number(rawProjectId);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [realtime, setRealtime] = useState("A ligar atualizações em tempo real...");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [projectData, taskData] = await Promise.all([getProject(projectId), getProjectTasks(projectId)]);
      setProject(projectData);
      setTasks(taskData);
    } catch (err) {
      if (err.status === 401) onSessionExpired();
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [projectId, onSessionExpired]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => connectRealtime((event) => {
    if (event.type === "connection.ready") {
      setRealtime("Canal WebSocket ligado; a aguardar eventos do servidor.");
      return;
    }
    if (event.projectId === projectId && event.type?.startsWith("task.")) {
      setRealtime("Recebida atualização de tarefa via WebSocket.");
      void loadData();
    }
  }), [loadData, projectId]);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true); setError(""); setSuccess("");
    try {
      await createTask(projectId, {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        dueDate: dueDate ? new Date(`${dueDate}T23:59:00`).toISOString() : null,
        assigneeId: user.id
      });
      setTitle(""); setDescription(""); setPriority("MEDIUM"); setDueDate("");
      await loadData();
      setSuccess("Tarefa criada com sucesso.");
    } catch (err) {
      if (err.status === 401) onSessionExpired(); else setError(err.message);
    } finally { setSaving(false); }
  }

  async function handleUpdate(task, patch) {
    setSaving(true); setError(""); setSuccess("");
    try {
      await updateTask(projectId, task.id, patch);
      await loadData();
      setSuccess("Tarefa atualizada.");
    } catch (err) {
      if (err.status === 401) onSessionExpired(); else setError(err.message);
    } finally { setSaving(false); }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Eliminar a tarefa '${task.title}'?`)) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      await deleteTask(projectId, task.id);
      await loadData();
      setSuccess("Tarefa eliminada.");
    } catch (err) {
      if (err.status === 401) onSessionExpired(); else setError(err.message);
    } finally { setSaving(false); }
  }

  return (
    <>
      <p><Link to="/projects">← Voltar aos projetos</Link></p>
      {loading && <p>A carregar projeto e tarefas...</p>}
      {project && <>
        <h1>Tarefas — {project.name}</h1>
        <p className="muted realtime-status">{realtime}</p>
        <form className="task-form" onSubmit={handleCreate}>
          <h2>Nova tarefa</h2>
          <Field label="Título" maxLength={150} value={title} onChange={setTitle} />
          <label>Descrição (opcional)<textarea maxLength={2000} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          <div className="form-grid">
            <label>Prioridade
              <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>Data limite (opcional)<input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          </div>
          <button disabled={saving || !title.trim()}>Criar tarefa</button>
        </form>
      </>}
      <Message type="error" text={error} />
      <Message type="success" text={success} />
      {!loading && project && tasks.length === 0 && <p>Este projeto ainda não tem tarefas.</p>}
      <div className="task-list">
        {tasks.map((task) => (
          <article className="task-card" key={task.id}>
            <div className="task-heading">
              <div>
                <h2>{task.title}</h2>
                {task.description && <p>{task.description}</p>}
                <small>Responsável: {task.assignee?.name || "Por atribuir"} · Criada por: {task.createdBy.name}</small>
                {task.dueDate && <small>Data limite: {new Date(task.dueDate).toLocaleDateString("pt-PT")}</small>}
              </div>
              <span className={`priority priority-${task.priority.toLowerCase()}`}>{PRIORITY_LABELS[task.priority]}</span>
            </div>
            <div className="task-actions">
              <label>Estado
                <select disabled={saving} value={task.status} onChange={(event) => handleUpdate(task, { status: event.target.value })}>
                  {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <button className="danger" disabled={saving} onClick={() => handleDelete(task)}>Eliminar</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
