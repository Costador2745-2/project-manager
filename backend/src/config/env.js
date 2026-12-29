require("dotenv").config({ quiet: true });

if (!process.env.DATABASE_URL)
{
    throw new Error("Falta definir DATABASE_URL no ficheiro .env.");
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
{
    throw new Error("JWT_SECRET tem de ter pelo menos 32 caracteres no ficheiro .env.");
}

module.exports = {
    JWT_SECRET: process.env.JWT_SECRET,
    CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
    PORT: process.env.PORT || 3000,
    AMQP_URL: process.env.AMQP_URL || "amqp://guest:guest@localhost:5672"
};
