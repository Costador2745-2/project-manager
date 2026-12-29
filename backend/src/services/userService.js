const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");

// Campos devolvidos pela API. O passwordHash nunca é incluído.
const USER_FIELDS = {
    id: true,
    name: true,
    email: true,
    username: true,
    role: true
};

async function createUser({ name, email, username, password })
{
    // A password é protegida através de hash antes de ser guardada.
    const passwordHash = await bcrypt.hash(password, 12);

    return prisma.user.create({
        data: {
            name,
            email,
            username,
            passwordHash
        },
        select: USER_FIELDS
    });
}

async function getUsers()
{
    return prisma.user.findMany({
        orderBy: { id: "asc" },
        select: USER_FIELDS
    });
}

async function getUserById(id)
{
    return prisma.user.findUnique({
        where: { id },
        select: USER_FIELDS
    });
}

async function updateUser(id, { name, email, username })
{
    return prisma.user.update({
        where: { id },
        data: { name, email, username },
        select: USER_FIELDS
    });
}

async function deleteUser(id)
{
    return prisma.user.delete({
        where: { id },
        select: USER_FIELDS
    });
}

module.exports = {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};
