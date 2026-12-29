const teamService = require("../services/teamService");
const { parseId, isText, isOptionalText, isEmail } = require("../utils/validation");

const INVALID_ID = "O id tem de ser um número inteiro maior que 0.";

async function getTeams(req, res)
{
    return res.status(200).json(await teamService.getTeams(req.user));
}

async function getTeamById(req, res)
{
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: INVALID_ID });
    const team = await teamService.getTeamById(id, req.user);
    if (!team) return res.status(404).json({ error: "Equipa não encontrada." });
    return res.status(200).json(team);
}

async function createTeam(req, res)
{
    const { name, description = null } = req.body || {};
    if (!isText(name, 100)) return res.status(400).json({ error: "O nome da equipa é obrigatório e deve ter até 100 caracteres." });
    if (!isOptionalText(description, 500)) return res.status(400).json({ error: "A descrição deve ter até 500 caracteres." });
    const team = await teamService.createTeam({ name: name.trim(), description: description ? description.trim() : null }, req.user);
    return res.status(201).json(team);
}

async function updateTeam(req, res)
{
    const id = parseId(req.params.id);
    const { name, description = null } = req.body || {};
    if (!id) return res.status(400).json({ error: INVALID_ID });
    if (!isText(name, 100)) return res.status(400).json({ error: "O nome da equipa é obrigatório e deve ter até 100 caracteres." });
    if (!isOptionalText(description, 500)) return res.status(400).json({ error: "A descrição deve ter até 500 caracteres." });

    try
    {
        return res.status(200).json(await teamService.updateTeam(id, {
            name: name.trim(), description: description ? description.trim() : null
        }, req.user));
    }
    catch (error)
    {
        if (error.code === "P2025") return res.status(404).json({ error: "Equipa não encontrada ou sem permissões." });
        throw error;
    }
}

async function deleteTeam(req, res)
{
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: INVALID_ID });
    try
    {
        return res.status(200).json(await teamService.deleteTeam(id, req.user));
    }
    catch (error)
    {
        if (error.code === "P2025") return res.status(404).json({ error: "Equipa não encontrada ou sem permissões." });
        throw error;
    }
}

async function addMember(req, res)
{
    const id = parseId(req.params.id);
    const { email } = req.body || {};
    if (!id) return res.status(400).json({ error: INVALID_ID });
    if (!isEmail(email)) return res.status(400).json({ error: "Indica um email válido de um utilizador registado." });

    const result = await teamService.addMember(id, email.trim().toLowerCase(), req.user);
    if (result.error === "TEAM_NOT_FOUND") return res.status(404).json({ error: "Equipa não encontrada ou sem permissões." });
    if (result.error === "USER_NOT_FOUND") return res.status(404).json({ error: "Utilizador não encontrado." });
    if (result.error === "ALREADY_MEMBER") return res.status(409).json({ error: "O utilizador já pertence à equipa." });
    return res.status(201).json(result.member);
}

async function removeMember(req, res)
{
    const teamId = parseId(req.params.id);
    const userId = parseId(req.params.userId);
    if (!teamId || !userId) return res.status(400).json({ error: INVALID_ID });

    const result = await teamService.removeMember(teamId, userId, req.user);
    if (result.error === "TEAM_NOT_FOUND") return res.status(404).json({ error: "Equipa não encontrada ou sem permissões." });
    if (result.error === "CANNOT_REMOVE_OWNER") return res.status(400).json({ error: "O proprietário não pode ser removido da equipa." });
    if (result.error === "MEMBER_NOT_FOUND") return res.status(404).json({ error: "Membro não encontrado." });
    return res.status(200).json({ message: "Membro removido da equipa." });
}

module.exports = { getTeams, getTeamById, createTeam, updateTeam, deleteTeam, addMember, removeMember };
