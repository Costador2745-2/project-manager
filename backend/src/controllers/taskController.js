const taskService = require("../services/taskService");
const { publishEvent } = require("../services/eventBus");
const { parseId, isText, isOptionalText, isOneOf, parseOptionalDate } = require("../utils/validation");

const STATUSES = ["TODO", "IN_PROGRESS", "DONE"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const INVALID_ID = "Os identificadores têm de ser números inteiros positivos.";

async function loadProject(req, res)
{
    const projectId = parseId(req.params.projectId);
    if (!projectId)
    {
        res.status(400).json({ error: INVALID_ID });
        return null;
    }
    const project = await taskService.getAccessibleProject(projectId, req.user);
    if (!project)
    {
        res.status(404).json({ error: "Projeto não encontrado." });
        return null;
    }
    return project;
}

function publishTaskEvent(type, project, task, user)
{
    void publishEvent({
        type,
        projectId: project.id,
        teamId: project.teamId,
        taskId: task.id,
        assigneeId: task.assignee?.id || null,
        actorId: user.id,
        task
    });
}

async function getTasks(req, res)
{
    const project = await loadProject(req, res);
    if (!project) return;
    return res.status(200).json(await taskService.getTasks(project.id));
}

async function getTask(req, res)
{
    const project = await loadProject(req, res);
    if (!project) return;
    const taskId = parseId(req.params.taskId);
    if (!taskId) return res.status(400).json({ error: INVALID_ID });
    const task = await taskService.getTask(project.id, taskId);
    if (!task) return res.status(404).json({ error: "Tarefa não encontrada." });
    return res.status(200).json(task);
}

async function createTask(req, res)
{
    const project = await loadProject(req, res);
    if (!project) return;
    const body = req.body || {};
    if (!isText(body.title, 150)) return res.status(400).json({ error: "O título é obrigatório e deve ter até 150 caracteres." });
    if (!isOptionalText(body.description, 2000)) return res.status(400).json({ error: "A descrição deve ter até 2000 caracteres." });
    if (body.status !== undefined && !isOneOf(body.status, STATUSES)) return res.status(400).json({ error: "Estado inválido. Usa TODO, IN_PROGRESS ou DONE." });
    if (body.priority !== undefined && !isOneOf(body.priority, PRIORITIES)) return res.status(400).json({ error: "Prioridade inválida. Usa LOW, MEDIUM ou HIGH." });

    const date = parseOptionalDate(body.dueDate);
    if (!date.valid) return res.status(400).json({ error: "A data limite é inválida." });

    let assigneeId;
    if (body.assigneeId !== undefined && body.assigneeId !== null && body.assigneeId !== "")
    {
        assigneeId = parseId(String(body.assigneeId));
        if (!assigneeId) return res.status(400).json({ error: "assigneeId tem de ser um inteiro positivo." });
    }
    else if (body.assigneeId === null || body.assigneeId === "") assigneeId = null;

    try
    {
        const task = await taskService.createTask(project, {
            title: body.title.trim(),
            description: body.description ? body.description.trim() : null,
            status: body.status || "TODO",
            priority: body.priority || "MEDIUM",
            dueDate: date.value,
            assigneeId
        }, req.user);
        publishTaskEvent("task.created", project, task, req.user);
        return res.status(201).json(task);
    }
    catch (error)
    {
        if (error.code === "INVALID_ASSIGNEE") return res.status(400).json({ error: "O responsável tem de pertencer à equipa associada ao projeto." });
        throw error;
    }
}

async function updateTask(req, res)
{
    const project = await loadProject(req, res);
    if (!project) return;
    const taskId = parseId(req.params.taskId);
    if (!taskId) return res.status(400).json({ error: INVALID_ID });
    const current = await taskService.getTask(project.id, taskId);
    if (!current) return res.status(404).json({ error: "Tarefa não encontrada." });

    const body = req.body || {};
    const data = {};
    if (Object.hasOwn(body, "title"))
    {
        if (!isText(body.title, 150)) return res.status(400).json({ error: "O título é obrigatório e deve ter até 150 caracteres." });
        data.title = body.title.trim();
    }
    if (Object.hasOwn(body, "description"))
    {
        if (!isOptionalText(body.description, 2000)) return res.status(400).json({ error: "A descrição deve ter até 2000 caracteres." });
        data.description = body.description ? body.description.trim() : null;
    }
    if (Object.hasOwn(body, "status"))
    {
        if (!isOneOf(body.status, STATUSES)) return res.status(400).json({ error: "Estado inválido." });
        data.status = body.status;
    }
    if (Object.hasOwn(body, "priority"))
    {
        if (!isOneOf(body.priority, PRIORITIES)) return res.status(400).json({ error: "Prioridade inválida." });
        data.priority = body.priority;
    }
    if (Object.hasOwn(body, "dueDate"))
    {
        const date = parseOptionalDate(body.dueDate);
        if (!date.valid) return res.status(400).json({ error: "A data limite é inválida." });
        data.dueDate = date.value;
    }
    if (Object.hasOwn(body, "assigneeId"))
    {
        if (body.assigneeId === null || body.assigneeId === "") data.assigneeId = null;
        else
        {
            data.assigneeId = parseId(String(body.assigneeId));
            if (!data.assigneeId) return res.status(400).json({ error: "assigneeId tem de ser um inteiro positivo." });
        }
    }
    if (Object.keys(data).length === 0) return res.status(400).json({ error: "Indica pelo menos um campo para atualizar." });

    try
    {
        const task = await taskService.updateTask(project, taskId, data, req.user);
        publishTaskEvent("task.updated", project, task, req.user);
        return res.status(200).json(task);
    }
    catch (error)
    {
        if (error.code === "INVALID_ASSIGNEE") return res.status(400).json({ error: "O responsável tem de pertencer à equipa associada ao projeto." });
        if (error.code === "P2025") return res.status(404).json({ error: "Tarefa não encontrada." });
        throw error;
    }
}

async function deleteTask(req, res)
{
    const project = await loadProject(req, res);
    if (!project) return;
    const taskId = parseId(req.params.taskId);
    if (!taskId) return res.status(400).json({ error: INVALID_ID });
    const current = await taskService.getTask(project.id, taskId);
    if (!current) return res.status(404).json({ error: "Tarefa não encontrada." });
    const deleted = await taskService.deleteTask(project.id, taskId);
    publishTaskEvent("task.deleted", project, current, req.user);
    return res.status(200).json(deleted);
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
