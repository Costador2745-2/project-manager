const prisma = require("../config/prisma");

const PROJECT_FIELDS = {
    id: true,
    name: true,
    createdAt: true,
    owner: { select: { id: true, name: true } },
    team: {
        select: {
            id: true,
            name: true,
            ownerId: true
        }
    }
};

function projectAccessWhere(user)
{
    if (user.role === "ADMIN") return {};

    return {
        OR: [
            { ownerId: user.id },
            {
                team: {
                    is: {
                        OR: [
                            { ownerId: user.id },
                            { members: { some: { userId: user.id } } }
                        ]
                    }
                }
            }
        ]
    };
}

function teamAccessWhere(user)
{
    if (user.role === "ADMIN") return {};
    return {
        OR: [
            { ownerId: user.id },
            { members: { some: { userId: user.id } } }
        ]
    };
}

async function getProjects(user)
{
    return prisma.project.findMany({
        where: projectAccessWhere(user),
        orderBy: { id: "desc" },
        select: PROJECT_FIELDS
    });
}

async function getProjectById(id, user)
{
    return prisma.project.findFirst({
        where: { id, ...projectAccessWhere(user) },
        select: PROJECT_FIELDS
    });
}

async function createProject(name, user, teamId = null)
{
    if (teamId !== null)
    {
        const team = await prisma.team.findFirst({
            where: { id: teamId, ...teamAccessWhere(user) },
            select: { id: true }
        });
        if (!team)
        {
            const error = new Error("TEAM_NOT_FOUND");
            error.code = "TEAM_NOT_FOUND";
            throw error;
        }
    }

    return prisma.project.create({
        data: { name, ownerId: user.id, teamId },
        select: PROJECT_FIELDS
    });
}

async function updateProject(id, name, user)
{
    return prisma.$transaction(async (transaction) => {
        const accessible = await transaction.project.findFirst({
            where: { id, ...projectAccessWhere(user) },
            select: { id: true }
        });
        if (!accessible)
        {
            const error = new Error("PROJECT_NOT_FOUND");
            error.code = "P2025";
            throw error;
        }
        return transaction.project.update({
            where: { id },
            data: { name },
            select: PROJECT_FIELDS
        });
    });
}

async function deleteProject(id, user)
{
    return prisma.$transaction(async (transaction) => {
        const accessible = await transaction.project.findFirst({
            where: { id, ...projectAccessWhere(user) },
            select: { id: true }
        });
        if (!accessible)
        {
            const error = new Error("PROJECT_NOT_FOUND");
            error.code = "P2025";
            throw error;
        }
        return transaction.project.delete({
            where: { id },
            select: { id: true, name: true, ownerId: true, teamId: true }
        });
    });
}

module.exports = {
    PROJECT_FIELDS,
    projectAccessWhere,
    teamAccessWhere,
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
