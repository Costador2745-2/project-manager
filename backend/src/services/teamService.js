const prisma = require("../config/prisma");
const { teamAccessWhere } = require("./projectService");

const TEAM_FIELDS = {
    id: true,
    name: true,
    description: true,
    createdAt: true,
    ownerId: true,
    owner: { select: { id: true, name: true, email: true } },
    members: {
        orderBy: { joinedAt: "asc" },
        select: {
            role: true,
            joinedAt: true,
            user: { select: { id: true, name: true, email: true, username: true } }
        }
    }
};

async function getTeams(user)
{
    return prisma.team.findMany({
        where: teamAccessWhere(user),
        orderBy: { id: "desc" },
        select: TEAM_FIELDS
    });
}

async function getTeamById(id, user)
{
    return prisma.team.findFirst({
        where: { id, ...teamAccessWhere(user) },
        select: TEAM_FIELDS
    });
}

async function createTeam({ name, description }, user)
{
    return prisma.team.create({
        data: {
            name,
            description,
            ownerId: user.id,
            members: { create: { user: { connect: { id: user.id } }, role: "OWNER" } }
        },
        select: TEAM_FIELDS
    });
}

async function updateTeam(id, { name, description }, user)
{
    return prisma.team.update({
        where: {
            id,
            ...(user.role === "ADMIN" ? {} : { ownerId: user.id })
        },
        data: { name, description },
        select: TEAM_FIELDS
    });
}

async function deleteTeam(id, user)
{
    return prisma.team.delete({
        where: {
            id,
            ...(user.role === "ADMIN" ? {} : { ownerId: user.id })
        },
        select: { id: true, name: true }
    });
}

async function addMember(teamId, email, user)
{
    const team = await prisma.team.findFirst({
        where: { id: teamId, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
        select: { id: true }
    });
    if (!team) return { error: "TEAM_NOT_FOUND" };

    const member = await prisma.user.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, username: true }
    });
    if (!member) return { error: "USER_NOT_FOUND" };

    try
    {
        await prisma.teamMember.create({ data: { teamId, userId: member.id, role: "MEMBER" } });
    }
    catch (error)
    {
        if (error.code === "P2002") return { error: "ALREADY_MEMBER" };
        throw error;
    }

    return { member };
}

async function removeMember(teamId, userId, user)
{
    const team = await prisma.team.findFirst({
        where: { id: teamId, ...(user.role === "ADMIN" ? {} : { ownerId: user.id }) },
        select: { id: true, ownerId: true }
    });
    if (!team) return { error: "TEAM_NOT_FOUND" };
    if (team.ownerId === userId) return { error: "CANNOT_REMOVE_OWNER" };

    const result = await prisma.teamMember.deleteMany({ where: { teamId, userId } });
    if (result.count === 0) return { error: "MEMBER_NOT_FOUND" };
    return { removed: true };
}

module.exports = { getTeams, getTeamById, createTeam, updateTeam, deleteTeam, addMember, removeMember };
