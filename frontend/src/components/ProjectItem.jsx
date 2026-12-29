import { useState } from "react";

export default function ProjectItem({ project, showOwner, disabled, onRename, onDelete, children }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);

  function handleEdit() {
    setName(project.name);
    setEditing(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = await onRename(project.id, name.trim());
    if (saved) setEditing(false);
  }

  function handleDelete() {
    if (window.confirm(`Eliminar o projeto "${project.name}" e as respetivas tarefas?`)) onDelete(project.id);
  }

  if (editing) {
    return (
      <li>
        <form className="inline" onSubmit={handleSubmit}>
          <input aria-label="Novo nome do projeto" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required autoFocus />
          <button disabled={disabled}>Guardar</button>
          <button type="button" className="secondary" onClick={() => setEditing(false)}>Cancelar</button>
        </form>
      </li>
    );
  }

  return (
    <li>
      <div className="project">
        <strong>{project.name}</strong>
        <small>
          Criado em {new Date(project.createdAt).toLocaleDateString("pt-PT")}
          {project.team && ` · Equipa: ${project.team.name}`}
          {showOwner && ` · por ${project.owner.name}`}
        </small>
      </div>
      {children}
      <button className="secondary" disabled={disabled} onClick={handleEdit}>Editar</button>
      <button className="danger" disabled={disabled} onClick={handleDelete}>Eliminar</button>
    </li>
  );
}
