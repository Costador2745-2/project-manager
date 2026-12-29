const http = require("node:http");
const app = require("./app");
const { PORT } = require("./config/env");
const { attachWebSocketServer, closeWebSocketConnections } = require("./services/websocketHub");
const { startEventBus, closeEventBus } = require("./services/eventBus");
const { processDomainEvent } = require("./services/eventWorker");
const prisma = require("./config/prisma");

const server = http.createServer(app);
attachWebSocketServer(server);
startEventBus(processDomainEvent);

server.listen(PORT, () => {
    console.log(`Servidor HTTP a correr em http://localhost:${PORT}`);
    console.log(`WebSocket disponível em ws://localhost:${PORT}/ws`);
});

async function shutdown(signal)
{
    console.log(`\n${signal}: a encerrar serviços...`);
    closeWebSocketConnections();
    server.close(async () => {
        await closeEventBus();
        await prisma.$disconnect();
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
