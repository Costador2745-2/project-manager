const authService = require("../services/authService");

async function login(req, res)
{
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string")
    {
        return res.status(400).json({ error: "O email e a password são obrigatórios." });
    }

    const result = await authService.login(email.trim().toLowerCase(), password);

    // A mensagem é igual para email desconhecido e password errada,
    // para não revelar que emails estão registados.
    if (!result)
    {
        return res.status(401).json({ error: "Credenciais inválidas." });
    }

    return res.status(200).json(result);
}

module.exports = {
    login
};
