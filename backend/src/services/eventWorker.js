const prisma = require("../config/prisma");
const webSocketHub = require("./websocketHub");

async function processDomainEvent(event)
{
    let recipientIds = [];

    if (event.teamId)
    {
        const team = await prisma.team.findUnique({
            where: { id: event.teamId },
            select: { ownerId: true, members: { select: { userId: true } } }
        });
        if (!team) return;
        recipientIds = [team.ownerId, ...team.members.map((member) => member.userId)];
    }
    else if (event.projectId)
    {
        const project = await prisma.project.findUnique({
            where: { id: event.projectId },
            select: { ownerId: true }
        });
        if (!project) return;
        recipientIds = [project.ownerId];
        if (event.assigneeId) recipientIds.push(event.assigneeId);
    }

    webSocketHub.broadcastToUsers(recipientIds, {
        type: event.type,
        projectId: event.projectId,
        teamId: event.teamId || null,
        taskId: event.taskId || null,
        actorId: event.actorId,
        task: event.task || null,
        emittedAt: event.emittedAt
    });
}

module.exports = { processDomainEvent };
