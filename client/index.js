const readline = require("node:readline/promises");
const { stdin, stdout } = require("node:process");
const { createApiClient } = require("./apiClient");

async function runDemo()
{
    const baseUrl = process.env.API_BASE_URL || "http://localhost:3000";
    const email = process.env.CLIENT_EMAIL;
    const password = process.env.CLIENT_PASSWORD;
    const projectId = Number(process.env.CLIENT_PROJECT_ID);
    if (!email || !password || !Number.isSafeInteger(projectId) || projectId <= 0)
    {
        throw new Error("Para --demo define CLIENT_EMAIL, CLIENT_PASSWORD e CLIENT_PROJECT_ID.");
    }

    const api = createApiClient(baseUrl);
    const user = await api.login(email, password);
    const projects = await api.getProjects();
    if (!projects.some((project) => project.id === projectId))
    {
        throw new Error("O utilizador autenticado não tem acesso ao projeto indicado.");
    }

    const tasksBefore = await api.getTasks(projectId);
    const created = await api.createTask(projectId, {
        title: `Teste cliente independente ${new Date().toISOString()}`,
        description: "Criada pelo cliente Node.js autónomo para validar consulta e alteração."
    });
    const updated = await api.updateTask(projectId, created.id, { status: "DONE" });
    console.log("CLIENT_DEMO_OK", JSON.stringify({
        user: user.email,
        projectsVisible: projects.length,
        tasksBefore: tasksBefore.length,
        createdTaskId: created.id,
        finalStatus: updated.status
    }));
}

async function main()
{
    const rl = readline.createInterface({ input: stdin, output: stdout });
    const api = createApiClient();

    try
    {
        const email = (await rl.question("Email: ")).trim();
        const password = await rl.question("Password: ");
        const user = await api.login(email, password);
        console.log(`\nSessão iniciada como ${user.name} (${user.role}).`);

        let running = true;
        while (running)
        {
            console.log("\n=== Project Manager — Cliente independente ===");
            console.log("1. Consultar projetos");
            console.log("2. Consultar equipas");
            console.log("3. Consultar tarefas de um projeto");
            console.log("4. Criar tarefa num projeto");
            console.log("5. Marcar tarefa como concluída");
            console.log("0. Sair");
            const option = (await rl.question("Opção: ")).trim();

            try
            {
                if (option === "1")
                {
                    const projects = await api.getProjects();
                    console.table(projects.map(({ id, name, team }) => ({ id, name, team: team?.name || "—" })));
                }
                else if (option === "2")
                {
                    const teams = await api.getTeams();
                    console.table(teams.map(({ id, name, owner, members }) => ({ id, name, owner: owner.name, members: members.length })));
                }
                else if (option === "3")
                {
                    const projectId = Number(await rl.question("ID do projeto: "));
                    const tasks = await api.getTasks(projectId);
                    console.table(tasks.map(({ id, title, status, priority, assignee }) => ({ id, title, status, priority, assignee: assignee?.name || "—" })));
                }
                else if (option === "4")
                {
                    const projectId = Number(await rl.question("ID do projeto: "));
                    const title = (await rl.question("Título da tarefa: ")).trim();
                    const description = (await rl.question("Descrição (opcional): ")).trim();
                    const created = await api.createTask(projectId, { title, description: description || null });
                    console.log(`Tarefa criada com o ID ${created.id}.`);
                }
                else if (option === "5")
                {
                    const projectId = Number(await rl.question("ID do projeto: "));
                    const taskId = Number(await rl.question("ID da tarefa: "));
                    const updated = await api.updateTask(projectId, taskId, { status: "DONE" });
                    console.log(`A tarefa '${updated.title}' foi marcada como concluída.`);
                }
                else if (option === "0") running = false;
                else console.log("Opção inválida.");
            }
            catch (error)
            {
                console.error(`Erro: ${error.message}`);
            }
        }
    }
    catch (error)
    {
        console.error(`Não foi possível iniciar o cliente: ${error.message}`);
        process.exitCode = 1;
    }
    finally
    {
        rl.close();
    }
}

if (require.main === module)
{
    const command = process.argv[2];
    const action = command === "--demo" ? runDemo : main;
    action().catch((error) => {
        console.error(`Erro: ${error.message}`);
        process.exitCode = 1;
    });
}

module.exports = { main, runDemo };
