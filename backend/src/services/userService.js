const prisma = require("../config/prisma");

async function createUser({ name, email, username })
{
    return prisma.user.create({ data: { name, email, username } });
}

async function getUsers()
{
    return prisma.user.findMany({ orderBy: { id: "asc" } });
}

async function getUserById(id)
{
    return prisma.user.findUnique({ where: { id } });
}

async function updateUser(id, { name, email, username })
{
    return prisma.user.update({
        where: { id },
        data: { name, email, username }
    });
}

async function deleteUser(id)
{
    return prisma.user.delete({ where: { id } });
}

module.exports = {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};
