const projectService = require("../services/projectService");
const { parseId, isText } = require("../utils/validation");

const INVALID_ID = "O id tem de ser um número inteiro maior que 0.";
const INVALID_NAME = "O nome do projeto é obrigatório e não pode ter mais de 100 caracteres.";
const NOT_FOUND = "Projeto não encontrado.";

async function getProjects(req, res)
{
    return res.status(200).json(await projectService.getProjects(req.user));
}

async function getProjectById(req, res)
{
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: INVALID_ID });

    const project = await projectService.getProjectById(id, req.user);
    if (!project) return res.status(404).json({ error: NOT_FOUND });
    return res.status(200).json(project);
}

async function createProject(req, res)
{
    const { name, teamId: rawTeamId } = req.body || {};
    if (!isText(name, 100)) return res.status(400).json({ error: INVALID_NAME });

    let teamId = null;
    if (rawTeamId !== undefined && rawTeamId !== null && rawTeamId !== "")
    {
        teamId = parseId(String(rawTeamId));
        if (!teamId) return res.status(400).json({ error: "teamId tem de ser um inteiro positivo." });
    }

    try
    {
        const project = await projectService.createProject(name.trim(), req.user, teamId);
        return res.status(201).json(project);
    }
    catch (error)
    {
        if (error.code === "TEAM_NOT_FOUND") return res.status(404).json({ error: "Equipa não encontrada." });
        throw error;
    }
}

async function updateProject(req, res)
{
    const id = parseId(req.params.id);
    const { name } = req.body || {};
    if (!id) return res.status(400).json({ error: INVALID_ID });
    if (!isText(name, 100)) return res.status(400).json({ error: INVALID_NAME });

    try
    {
        return res.status(200).json(await projectService.updateProject(id, name.trim(), req.user));
    }
    catch (error)
    {
        if (error.code === "P2025") return res.status(404).json({ error: NOT_FOUND });
        throw error;
    }
}

async function deleteProject(req, res)
{
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: INVALID_ID });

    try
    {
        return res.status(200).json(await projectService.deleteProject(id, req.user));
    }
    catch (error)
    {
        if (error.code === "P2025") return res.status(404).json({ error: NOT_FOUND });
        throw error;
    }
}

module.exports = { getProjects, getProjectById, createProject, updateProject, deleteProject };
