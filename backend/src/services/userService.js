const prisma = require("../config/prisma");

async function createUser(userData) 
{
    const user = await prisma.user.create(
    {
        data: userData,
    });

    return user;
}

async function getUsers() 
{
    const users = await prisma.user.findMany();

    return users;
}

async function getUserById(id) 
{
    const user = await prisma.user.findUnique(
    {
        where: { id }
    });

    return user;
}

async function updateUser(id, userData) 
{
    const updatedUser = await prisma.user.update(
    {
        where: { id },
        data: userData
    });

    return updatedUser;
}

async function deleteUser(id)
{
        const deletedUser = await prisma.user.delete(
        {
            where: { id }
        });
        return deletedUser;
}

module.exports = {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    updateUser
};