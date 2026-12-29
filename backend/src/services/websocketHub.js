const WebSocket = require("ws");
const authService = require("./authService");

const clients = new Set();
let webSocketServer = null;

function attachWebSocketServer(server)
{
    webSocketServer = new WebSocket.Server({
        noServer: true,
        handleProtocols(protocols) {
            return protocols.has("project-manager") ? "project-manager" : false;
        }
    });

    server.on("upgrade", async (request, socket, head) => {
        const pathname = new URL(request.url, "http://localhost").pathname;
        if (pathname !== "/ws")
        {
            socket.destroy();
            return;
        }

        const protocols = (request.headers["sec-websocket-protocol"] || "")
            .split(",").map((part) => part.trim()).filter(Boolean);
        const token = protocols.find((protocol) => protocol !== "project-manager");
        if (!protocols.includes("project-manager") || !token)
        {
            socket.write("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
            socket.destroy();
            return;
        }

        try
        {
            const user = await authService.getUserFromToken(token);
            if (!user)
            {
                socket.write("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
                socket.destroy();
                return;
            }

            webSocketServer.handleUpgrade(request, socket, head, (ws) => {
                ws.user = { id: user.id, role: user.role };
                clients.add(ws);
                ws.send(JSON.stringify({ type: "connection.ready", userId: user.id }));
                ws.on("close", () => clients.delete(ws));
                ws.on("error", () => clients.delete(ws));
            });
        }
        catch
        {
            socket.write("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
            socket.destroy();
        }
    });
}

function broadcastToUsers(userIds, event)
{
    const recipients = new Set(userIds);
    const message = JSON.stringify(event);
    for (const client of clients)
    {
        if (client.readyState === WebSocket.OPEN && (recipients.has(client.user.id) || client.user.role === "ADMIN"))
        {
            client.send(message);
        }
    }
}

function connectedClients()
{
    return clients.size;
}

function closeWebSocketConnections()
{
    for (const client of clients)
    {
        try { client.terminate(); } catch { /* encerramento */ }
    }
    clients.clear();
    webSocketServer?.close();
}

module.exports = { attachWebSocketServer, broadcastToUsers, connectedClients, closeWebSocketConnections };
