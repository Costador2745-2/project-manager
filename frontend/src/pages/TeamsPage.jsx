import { useEffect, useState } from "react";
import {
  addTeamMember,
  createTeam,
  deleteTeam,
  getTeams,
  removeTeamMember
} from "../api";
import Field from "../components/Field";
import Message from "../components/Message";

export default function TeamsPage({ user, onSessionExpired }) {
  const [teams, setTeams] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [memberEmails, setMemberEmails] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => { loadTeams(); }, []);

  function showError(err) {
    if (err.status === 401) onSessionExpired();
    else setError(err.message);
  }

  async function loadTeams() {
    setLoading(true);
    setError("");
    try {
      setTeams(await getTeams());
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true); setError(""); setSuccess("");
    try {
      await createTeam({ name: name.trim(), description: description.trim() || null });
      setName(""); setDescription("");
      await loadTeams();
      setSuccess("Equipa criada com sucesso.");
    } catch (err) { showError(err); }
    finally { setSaving(false); }
  }

  async function handleAddMember(teamId) {
    const email = (memberEmails[teamId] || "").trim();
    if (!email) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      await addTeamMember(teamId, email);
      setMemberEmails((current) => ({ ...current, [teamId]: "" }));
      await loadTeams();
      setSuccess("Membro adicionado à equipa.");
    } catch (err) { showError(err); }
    finally { setSaving(false); }
  }

  async function handleRemoveMember(teamId, member) {
    if (!window.confirm(`Remover ${member.user.name} da equipa?`)) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      await removeTeamMember(teamId, member.user.id);
      await loadTeams();
      setSuccess("Membro removido.");
    } catch (err) { showError(err); }
    finally { setSaving(false); }
  }

  async function handleDelete(team) {
    if (!window.confirm(`Eliminar a equipa '${team.name}'? Os projetos associados ficam sem equipa.`)) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      await deleteTeam(team.id);
      await loadTeams();
      setSuccess("Equipa eliminada.");
    } catch (err) { showError(err); }
    finally { setSaving(false); }
  }

  return (
    <>
      <h1>Equipas</h1>
      <p className="muted">Cria equipas e gere os membros que podem colaborar nos projetos associados.</p>
      <form className="team-form" onSubmit={handleCreate}>
        <Field label="Nome da equipa" maxLength={100} value={name} onChange={setName} />
        <Field label="Descrição (opcional)" maxLength={500} value={description} onChange={setDescription} required={false} />
        <button disabled={saving}>Criar equipa</button>
      </form>
      <Message type="error" text={error} />
      <Message type="success" text={success} />
      {loading && <p>A carregar equipas...</p>}
      {!loading && teams.length === 0 && <p>Ainda não existem equipas.</p>}
      <div className="team-list">
        {teams.map((team) => {
          const isOwner = user.role === "ADMIN" || team.ownerId === user.id;
          return (
            <section className="team-card" key={team.id}>
              <div className="team-heading">
                <div>
                  <h2>{team.name}</h2>
                  <p>{team.description || "Sem descrição"}</p>
                  <small>Responsável: {team.owner.name} · {team.members.length} membro(s)</small>
                </div>
                {isOwner && <button className="danger" disabled={saving} onClick={() => handleDelete(team)}>Eliminar equipa</button>}
              </div>
              <h3>Membros</h3>
              <ul className="member-list">
                {team.members.map((member) => (
                  <li key={member.user.id}>
                    <span>{member.user.name} <small>{member.user.email} · {member.role}</small></span>
                    {isOwner && member.role !== "OWNER" && (
                      <button className="secondary" disabled={saving} onClick={() => handleRemoveMember(team.id, member)}>Remover</button>
                    )}
                  </li>
                ))}
              </ul>
              {isOwner && (
                <form className="inline member-form" onSubmit={(event) => { event.preventDefault(); handleAddMember(team.id); }}>
                  <label>
                    Adicionar membro por email
                    <input type="email" value={memberEmails[team.id] || ""} onChange={(event) => setMemberEmails((current) => ({ ...current, [team.id]: event.target.value }))} placeholder="utilizador@exemplo.pt" required />
                  </label>
                  <button disabled={saving}>Adicionar</button>
                </form>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
