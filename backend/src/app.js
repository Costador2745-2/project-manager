const express = require("express");
const cors = require("cors");
const { CORS_ORIGIN } = require("./config/env");

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const userRoutes = require("./routes/userRoutes");
const teamRoutes = require("./routes/teamRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: "1mb" }));

// Rota de verificação do estado da API.
app.get("/health", (req, res) => {
    return res.status(200).json({ status: "ok" });
});

// Rotas principais da aplicação.
app.use("/auth", authRoutes);
app.use("/projects", projectRoutes);
app.use("/projects/:projectId/tasks", taskRoutes);
app.use("/teams", teamRoutes);
app.use("/users", userRoutes);

// Tratamento de rotas inexistentes.
app.use((req, res) => {
    return res.status(404).json({
        error: "Rota não encontrada."
    });
});

// Tratamento centralizado de erros da API.
app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({
            error: error.message || "Pedido inválido."
        });
    }

    // Apresenta o erro completo no terminal durante o desenvolvimento.
    console.error(`\n[ERRO API] ${req.method} ${req.originalUrl}`);
    console.error(error.stack || error);

    // Não expõe detalhes internos ao cliente.
    return res.status(500).json({
        error: "Erro interno do servidor."
    });
});

module.exports = app;
