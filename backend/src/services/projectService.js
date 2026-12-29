const prisma = require("../config/prisma");

async function getProjects()
{
    return prisma.project.findMany({ orderBy: { id: "desc" } });
}

async function getProjectById(id)
{
    return prisma.project.findUnique({ where: { id } });
}

async function createProject(name)
{
    return prisma.project.create({ data: { name } });
}

async function updateProject(id, name)
{
    return prisma.project.update({
        where: { id },
        data: { name }
    });
}

async function deleteProject(id)
{
    return prisma.project.delete({ where: { id } });
}

module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
