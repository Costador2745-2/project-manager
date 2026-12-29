const projectService = require("../services/projectService");
const { parseId, isText } = require("../utils/validation");

const INVALID_ID = "O id tem de ser um número inteiro maior que 0.";
const INVALID_NAME = "O nome do projeto é obrigatório e não pode ter mais de 100 caracteres.";
const NOT_FOUND = "Projeto não encontrado.";

async function getProjects(req, res)
{
    const projects = await projectService.getProjects();
    return res.status(200).json(projects);
}

async function getProjectById(req, res)
{
    const id = parseId(req.params.id);

    if (!id)
    {
        return res.status(400).json({ error: INVALID_ID });
    }

    const project = await projectService.getProjectById(id);

    if (!project)
    {
        return res.status(404).json({ error: NOT_FOUND });
    }

    return res.status(200).json(project);
}

async function createProject(req, res)
{
    const { name } = req.body || {};

    if (!isText(name, 100))
    {
        return res.status(400).json({ error: INVALID_NAME });
    }

    const project = await projectService.createProject(name.trim());
    return res.status(201).json(project);
}

async function updateProject(req, res)
{
    const id = parseId(req.params.id);
    const { name } = req.body || {};

    if (!id)
    {
        return res.status(400).json({ error: INVALID_ID });
    }

    if (!isText(name, 100))
    {
        return res.status(400).json({ error: INVALID_NAME });
    }

    try
    {
        const project = await projectService.updateProject(id, name.trim());
        return res.status(200).json(project);
    }
    catch (error)
    {
        if (error.code === "P2025")
        {
            return res.status(404).json({ error: NOT_FOUND });
        }

        throw error;
    }
}

async function deleteProject(req, res)
{
    const id = parseId(req.params.id);

    if (!id)
    {
        return res.status(400).json({ error: INVALID_ID });
    }

    try
    {
        const project = await projectService.deleteProject(id);
        return res.status(200).json(project);
    }
    catch (error)
    {
        if (error.code === "P2025")
        {
            return res.status(404).json({ error: NOT_FOUND });
        }

        throw error;
    }
}

module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
