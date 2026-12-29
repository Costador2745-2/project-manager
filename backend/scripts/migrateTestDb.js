require("dotenv").config({
    path: require("node:path").resolve(__dirname, "../.env.test"),
    quiet: true
});

const { execSync } = require("node:child_process");
const path = require("node:path");

const databaseUrl = process.env.TEST_DATABASE_URL;

// Verifica se foi definida uma base de dados exclusiva para testes.
if (!databaseUrl)
{
    console.error("Falta TEST_DATABASE_URL no ficheiro .env.test.");
    process.exit(1);
}

// Impede que os testes sejam executados na base de dados principal.
if (!/test/i.test(new URL(databaseUrl).pathname))
{
    console.error("Por segurança, a base de dados deve ter 'test' no nome.");
    process.exit(1);
}

// Aplica as migrações na base de dados exclusiva de testes.
const command = process.platform === "win32"
    ? "npx.cmd prisma migrate deploy"
    : "npx prisma migrate deploy";

execSync(command, {
    cwd: path.resolve(__dirname, ".."),
    stdio: "inherit",
    env: {
        ...process.env,
        DATABASE_URL: databaseUrl
    }
});