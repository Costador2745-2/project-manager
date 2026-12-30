const path = require("node:path");
require("dotenv").config({
    path: path.resolve(__dirname, "../.env"),
    quiet: true
});

const { PrismaClient } = require("@prisma/client");
const { isEmail } = require("../src/utils/validation");

if (!process.env.DATABASE_URL)
{
    console.error("Falta definir DATABASE_URL no ficheiro backend/.env.");
    process.exit(1);
}

const email = (process.argv[2] || "").trim().toLowerCase();

if (!isEmail(email))
{
    console.error("Uso: npm run make-admin -- email@exemplo.pt");
    process.exit(1);
}

const prisma = new PrismaClient();

async function main()
{
    try
    {
        const user = await prisma.user.update({
            where: { email },
            data: { role: "ADMIN" },
            select: { id: true, name: true, email: true, role: true }
        });

        console.log(`Utilizador promovido a ADMIN: ${user.name} (${user.email}) [id=${user.id}]`);
    }
    catch (error)
    {
        if (error.code === "P2025")
        {
            console.error(`Utilizador com o email '${email}' não encontrado.`);
            process.exitCode = 1;
            return;
        }

        throw error;
    }
    finally
    {
        await prisma.$disconnect();
    }
}

main().catch((error) => {
    console.error("Erro ao promover utilizador:", error.message);
    process.exit(1);
});
