const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const { JWT_SECRET } = require("../config/env");
const { getUserById } = require("./userService");

// Devolve o token e o utilizador, ou null se as credenciais estiverem erradas.
async function login(email, password)
{
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    {
        return null;
    }

    const token = jwt.sign({}, JWT_SECRET, {
        algorithm: "HS256",
        subject: String(user.id),
        expiresIn: "1h"
    });

    return { token, user: await getUserById(user.id) };
}

// Devolve o utilizador do token, ou null se o token não for válido.
// O papel (role) é lido da base de dados e não do token.
async function getUserFromToken(token)
{
    try
    {
        const payload = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
        return await getUserById(Number(payload.sub));
    }
    catch (error)
    {
        if (error instanceof jwt.JsonWebTokenError)
        {
            return null;
        }

        throw error;
    }
}

module.exports = {
    login,
    getUserFromToken
};
