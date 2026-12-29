require("dotenv").config({ quiet: true });

// O servidor não arranca sem a configuração obrigatória.
if (!process.env.DATABASE_URL)
{
    throw new Error("Falta definir DATABASE_URL no ficheiro .env.");
}

module.exports = {
    CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
    PORT: process.env.PORT || 3000
};
