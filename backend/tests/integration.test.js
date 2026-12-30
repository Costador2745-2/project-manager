const fs = require("node:fs");

// Carrega apenas as variáveis de teste, sem substituir variáveis já definidas no terminal.
if (fs.existsSync(".env.test"))
{
    for (const line of fs.readFileSync(".env.test", "utf8").split(/\r?\n/))
    {
        const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (!match || process.env[match[1]] !== undefined) continue;
        process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2");
    }
}

const test = require("node:test");
const assert = require("node:assert/strict");

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl)
{
    test("testes de integração da API (definir TEST_DATABASE_URL para executar)", { skip: "Configura TEST_DATABASE_URL com uma base de dados exclusiva de testes." }, () => {});
}
else
{
    if (!/test/i.test(new URL(testDatabaseUrl).pathname))
    {
        throw new Error("Por segurança, TEST_DATABASE_URL deve apontar para uma base de dados cujo nome inclua 'test'.");
    }

    process.env.DATABASE_URL = testDatabaseUrl;
    process.env.JWT_SECRET = process.env.TEST_JWT_SECRET || "test-secret-project-manager-2026-27-only";
    process.env.CORS_ORIGIN = "http://localhost:5173";
    if (process.env.TEST_AMQP_URL) process.env.AMQP_URL = process.env.TEST_AMQP_URL;

    const http = require("node:http");
    const { spawn } = require("node:child_process");
    const path = require("node:path");
    const app = require("../src/app");
    const prisma = require("../src/config/prisma");
    const WebSocket = process.env.TEST_AMQP_URL ? require("ws") : null;
    const eventBus = require("../src/services/eventBus");
    const websocketHub = require("../src/services/websocketHub");
    const { processDomainEvent } = require("../src/services/eventWorker");

    async function api(baseUrl, method, path, token, body)
    {
        const headers = { Accept: "application/json" };
        if (token) headers.Authorization = `Bearer ${token}`;
        if (body !== undefined) headers["Content-Type"] = "application/json";

        const response = await fetch(`${baseUrl}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body)
        });

        const payload = await response.json().catch(() => ({}));
        return { status: response.status, body: payload };
    }

    // Executa o CLI sem bloquear o event loop do servidor HTTP usado no teste.
    function runCliDemo(cliPath, options)
    {
        return new Promise((resolve, reject) => {
            const child = spawn(process.execPath, [cliPath, "--demo"], {
                ...options,
                stdio: ["ignore", "pipe", "pipe"],
                windowsHide: true
            });

            let stdout = "";
            let stderr = "";
            let timedOut = false;

            child.stdout.setEncoding("utf8");
            child.stderr.setEncoding("utf8");

            child.stdout.on("data", (data) => { stdout += data; });
            child.stderr.on("data", (data) => { stderr += data; });

            const timer = setTimeout(() => {
                timedOut = true;
                child.kill();
            }, 15000);

            child.once("error", (error) => {
                clearTimeout(timer);
                reject(error);
            });

            child.once("close", (status, signal) => {
                clearTimeout(timer);
                resolve({ status, signal, stdout, stderr, timedOut });
            });
        });
    }

    test("fluxos de autenticação, equipas, projetos, tarefas e cliente independente", async () => {
        await prisma.task.deleteMany();
        await prisma.teamMember.deleteMany();
        await prisma.project.deleteMany();
        await prisma.team.deleteMany();
        await prisma.user.deleteMany();

        const server = http.createServer(app);

        if (process.env.TEST_AMQP_URL)
        {
            websocketHub.attachWebSocketServer(server);
            eventBus.startEventBus(processDomainEvent);
        }

        await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
        const baseUrl = `http://127.0.0.1:${server.address().port}`;

        try
        {
            const ownerData = {
                name: "Dono Teste",
                email: "owner@example.test",
                username: "owner-test",
                password: "password123"
            };

            const memberData = {
                name: "Membro Teste",
                email: "member@example.test",
                username: "member-test",
                password: "password123"
            };

            const outsiderData = {
                name: "Visitante Teste",
                email: "outsider@example.test",
                username: "outsider-test",
                password: "password123"
            };

            // Verifica proteção das rotas.
            const noAuth = await api(baseUrl, "GET", "/teams");
            assert.equal(noAuth.status, 401, "rotas protegidas devem exigir autenticação");

            const usersNoAuth = await api(baseUrl, "GET", "/users");
            assert.equal(usersNoAuth.status, 401, "listagem de utilizadores deve exigir autenticação");

            // Registo e autenticação do proprietário.
            const ownerRegistration = await api(baseUrl, "POST", "/users", null, ownerData);
            assert.equal(ownerRegistration.status, 201);

            const ownerLogin = await api(baseUrl, "POST", "/auth/login", null, {
                email: ownerData.email,
                password: ownerData.password
            });

            assert.equal(ownerLogin.status, 200);
            const ownerToken = ownerLogin.body.token;

            // Utilizador com papel USER pode consultar o próprio perfil, mas não listar todos os utilizadores.
            const selfProfile = await api(baseUrl, "GET", `/users/${ownerRegistration.body.id}`, ownerToken);
            assert.equal(selfProfile.status, 200);

            const listUsersAsRegularUser = await api(baseUrl, "GET", "/users", ownerToken);
            assert.equal(listUsersAsRegularUser.status, 403, "apenas ADMIN pode listar todos os utilizadores");

            // Criação da equipa.
            const teamResponse = await api(
                baseUrl,
                "POST",
                "/teams",
                ownerToken,
                {
                    name: "Equipa de Teste",
                    description: "Equipa criada pela suite de integração."
                }
            );

            assert.equal(teamResponse.status, 201);
            const teamId = teamResponse.body.id;

            // Registo e associação de um membro.
            const memberRegistration = await api(baseUrl, "POST", "/users", null, memberData);
            assert.equal(memberRegistration.status, 201);

            const addMember = await api(
                baseUrl,
                "POST",
                `/teams/${teamId}/members`,
                ownerToken,
                { email: memberData.email }
            );

            assert.equal(addMember.status, 201);

            // Criação do projeto associado à equipa.
            const projectResponse = await api(
                baseUrl,
                "POST",
                "/projects",
                ownerToken,
                {
                    name: "Projeto de Teste",
                    teamId
                }
            );

            assert.equal(projectResponse.status, 201);
            const projectId = projectResponse.body.id;

            // Criação de uma tarefa.
            const taskResponse = await api(
                baseUrl,
                "POST",
                `/projects/${projectId}/tasks`,
                ownerToken,
                {
                    title: "Implementar testes",
                    description: "Tarefa de integração",
                    priority: "HIGH"
                }
            );

            assert.equal(taskResponse.status, 201);
            const taskId = taskResponse.body.id;
            assert.equal(taskResponse.body.status, "TODO");

            // Verifica que o membro consegue aceder ao projeto.
            const memberLogin = await api(
                baseUrl,
                "POST",
                "/auth/login",
                null,
                {
                    email: memberData.email,
                    password: memberData.password
                }
            );

            assert.equal(memberLogin.status, 200);
            const memberToken = memberLogin.body.token;

            const sharedProject = await api(
                baseUrl,
                "GET",
                `/projects/${projectId}`,
                memberToken
            );

            assert.equal(
                sharedProject.status,
                200,
                "membros da equipa devem aceder aos projetos associados"
            );

            // Verifica que um utilizador externo não tem acesso.
            const outsiderRegistration = await api(
                baseUrl,
                "POST",
                "/users",
                null,
                outsiderData
            );

            assert.equal(outsiderRegistration.status, 201);

            const outsiderLogin = await api(
                baseUrl,
                "POST",
                "/auth/login",
                null,
                {
                    email: outsiderData.email,
                    password: outsiderData.password
                }
            );

            const outsiderTasks = await api(
                baseUrl,
                "GET",
                `/projects/${projectId}/tasks`,
                outsiderLogin.body.token
            );

            assert.equal(
                outsiderTasks.status,
                404,
                "utilizadores externos não devem consultar tarefas de projetos alheios"
            );

            // Utilizador autenticado não pode consultar nem eliminar o perfil de outro utilizador.
            const outsiderReadOtherUser = await api(
                baseUrl,
                "GET",
                `/users/${ownerRegistration.body.id}`,
                outsiderLogin.body.token
            );
            assert.equal(outsiderReadOtherUser.status, 403);

            const outsiderDeleteOtherUser = await api(
                baseUrl,
                "DELETE",
                `/users/${ownerRegistration.body.id}`,
                outsiderLogin.body.token
            );
            assert.equal(outsiderDeleteOtherUser.status, 403);

            // Executa o cliente CLI real sem bloquear o servidor HTTP.
            const cliPath = path.resolve(__dirname, "../../client/index.js");

            const cliResult = await runCliDemo(cliPath, {
                cwd: path.resolve(__dirname, "../.."),
                env: {
                    ...process.env,
                    API_BASE_URL: baseUrl,
                    CLIENT_EMAIL: memberData.email,
                    CLIENT_PASSWORD: memberData.password,
                    CLIENT_PROJECT_ID: String(projectId)
                }
            });

            assert.equal(
                cliResult.status,
                0,
                `cliente independente falhou (signal=${cliResult.signal}, timeout=${cliResult.timedOut}):\n${cliResult.stderr}\n${cliResult.stdout}`
            );

            assert.match(cliResult.stdout, /CLIENT_DEMO_OK/);
            assert.match(cliResult.stdout, /"finalStatus":"DONE"/);

            // Demonstra RabbitMQ -> worker assíncrono -> WebSocket.
            if (process.env.TEST_AMQP_URL)
            {
                const connectedDeadline = Date.now() + 10000;

                while (!eventBus.isConnected() && Date.now() < connectedDeadline)
                {
                    await new Promise((resolve) => setTimeout(resolve, 200));
                }

                if (!eventBus.isConnected())
                {
                    console.warn(
                        "RabbitMQ não está disponível; os fluxos REST e CLI foram testados, mas o WebSocket foi omitido."
                    );
                }
                else
                {
                    const wsUrl = baseUrl.replace("http://", "ws://") + "/ws";
                    const socket = new WebSocket(wsUrl, ["project-manager", memberToken]);

                    const deliveredEvent = new Promise((resolve, reject) => {
                        const timer = setTimeout(
                            () => reject(new Error("Timeout à espera do evento WebSocket.")),
                            10000
                        );

                        socket.on("message", (data) => {
                            const message = JSON.parse(data.toString());

                            if (message.type === "task.updated" && message.taskId === taskId)
                            {
                                clearTimeout(timer);
                                resolve(message);
                            }
                        });

                        socket.on("error", (error) => {
                            clearTimeout(timer);
                            reject(error);
                        });
                    });

                    await new Promise((resolve, reject) => {
                        const timer = setTimeout(
                            () => reject(new Error("Timeout ao ligar WebSocket.")),
                            5000
                        );

                        socket.once("open", () => {
                            clearTimeout(timer);
                            resolve();
                        });

                        socket.once("error", (error) => {
                            clearTimeout(timer);
                            reject(error);
                        });
                    });

                    const published = await eventBus.publishEvent({
                        type: "task.updated",
                        projectId,
                        teamId,
                        taskId,
                        actorId: ownerLogin.body.user.id,
                        task: {
                            id: taskId,
                            title: "Implementar testes",
                            status: "IN_PROGRESS"
                        }
                    });

                    assert.equal(published, true, "o evento deve ser aceite pelo RabbitMQ");

                    const received = await deliveredEvent;
                    assert.equal(received.teamId, teamId);

                    socket.close();
                }
            }

            // Confirma que a tarefa original continua e que o CLI criou outra tarefa.
            const tasksAfterUpdate = await api(
                baseUrl,
                "GET",
                `/projects/${projectId}/tasks`,
                ownerToken
            );

            assert.equal(tasksAfterUpdate.status, 200);

            assert.equal(
                tasksAfterUpdate.body.find((task) => task.id === taskId).status,
                "TODO"
            );

            assert.ok(
                tasksAfterUpdate.body.some(
                    (task) => task.title.startsWith("Teste cliente independente")
                )
            );

            // Verifica validação de duplicados e dados inválidos.
            const duplicateMember = await api(
                baseUrl,
                "POST",
                `/teams/${teamId}/members`,
                ownerToken,
                { email: memberData.email }
            );

            assert.equal(duplicateMember.status, 409);

            const invalidTask = await api(
                baseUrl,
                "POST",
                `/projects/${projectId}/tasks`,
                ownerToken,
                {
                    title: "",
                    status: "BLOCKED"
                }
            );

            assert.equal(invalidTask.status, 400);
        }
        finally
        {
            if (process.env.TEST_AMQP_URL)
            {
                websocketHub.closeWebSocketConnections();
                await eventBus.closeEventBus();
            }

            await new Promise((resolve) => server.close(resolve));

            await prisma.task.deleteMany();
            await prisma.teamMember.deleteMany();
            await prisma.project.deleteMany();
            await prisma.team.deleteMany();
            await prisma.user.deleteMany();

            await prisma.$disconnect();
        }
    });
}
