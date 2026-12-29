const authService = require("../services/authService");

// Só deixa passar pedidos com um token válido.
async function requireAuth(req, res, next)
{
    const [type, token] = (req.headers.authorization || "").split(" ");

    if (type !== "Bearer" || !token)
    {
        return res.status(401).json({ error: "Autenticação necessária." });
    }

    const user = await authService.getUserFromToken(token);

    if (!user)
    {
        return res.status(401).json({ error: "Token inválido ou expirado." });
    }

    req.user = user;
    next();
}

// Só deixa passar administradores.
function requireAdmin(req, res, next)
{
    if (req.user.role !== "ADMIN")
    {
        return res.status(403).json({ error: "Sem permissão para esta operação." });
    }

    next();
}

// Só deixa passar o próprio utilizador ou um administrador.
function requireSelfOrAdmin(req, res, next)
{
    if (req.user.role !== "ADMIN" && req.user.id !== Number(req.params.id))
    {
        return res.status(403).json({ error: "Sem permissão para esta operação." });
    }

    next();
}

module.exports = {
    requireAuth,
    requireAdmin,
    requireSelfOrAdmin
};
