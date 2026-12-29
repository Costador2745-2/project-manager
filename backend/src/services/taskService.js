const prisma = require("../config/prisma");
const { projectAccessWhere } = require("./projectService");

const TASK_FIELDS = {
    id: true,
    title: true,
    description: true,
    status: true,
    priority: true,
    dueDate: true,
    createdAt: true,
    updatedAt: true,
    projectId: true,
    assignee: { select: { id: true, name: true, email: true } },
    createdBy: { select: { id: true, name: true } }
};

async function getAccessibleProject(projectId, user)
{
    return prisma.project.findFirst({
        where: { id: projectId, ...projectAccessWhere(user) },
        select: {
            id: true,
            name: true,
            ownerId: true,
            teamId: true,
            team: {
                select: {
                    ownerId: true,
                    members: { select: { userId: true } }
                }
            }
        }
    });
}

async function validateAssignee(project, assigneeId, actor)
{
    if (assigneeId === null || assigneeId === undefined) return true;
    const assignee = await prisma.user.findUnique({ where: { id: assigneeId }, select: { id: true } });
    if (!assignee) return false;
    if (actor?.role === "ADMIN") return true;

    if (!project.teamId)
    {
        return assigneeId === project.ownerId;
    }

    return project.team.ownerId === assigneeId || project.team.members.some((member) => member.userId === assigneeId);
}

async function getTasks(projectId)
{
    return prisma.task.findMany({
        where: { projectId },
        orderBy: [{ dueDate: "asc" }, { id: "desc" }],
        select: TASK_FIELDS
    });
}

async function getTask(projectId, taskId)
{
    return prisma.task.findFirst({ where: { id: taskId, projectId }, select: TASK_FIELDS });
}

async function createTask(project, data, user)
{
    if (!(await validateAssignee(project, data.assigneeId, user)))
    {
        const error = new Error("INVALID_ASSIGNEE");
        error.code = "INVALID_ASSIGNEE";
        throw error;
    }

    return prisma.task.create({
        data: {
            ...data,
            projectId: project.id,
            createdById: user.id
        },
        select: TASK_FIELDS
    });
}

async function updateTask(project, taskId, data, actor)
{
    if (data.assigneeId !== undefined && !(await validateAssignee(project, data.assigneeId, actor)))
    {
        const error = new Error("INVALID_ASSIGNEE");
        error.code = "INVALID_ASSIGNEE";
        throw error;
    }

    return prisma.task.update({
        where: { id: taskId, projectId: project.id },
        data,
        select: TASK_FIELDS
    });
}

async function deleteTask(projectId, taskId)
{
    return prisma.task.delete({
        where: { id: taskId, projectId },
        select: { id: true, title: true }
    });
}

module.exports = { TASK_FIELDS, getAccessibleProject, getTasks, getTask, createTask, updateTask, deleteTask };
