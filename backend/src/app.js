const express = require("express");
const cors = require("cors");
const { CORS_ORIGIN } = require("./config/env");
const projectRoutes = require("./routes/projectRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.use("/projects", projectRoutes); // pedidos que comecem por /projects são encaminhados para projectRoutes.
app.use("/users", userRoutes); // pedidos que comecem por /users são encaminhados para userRoutes.

app.use((req, res) => {
    return res.status(404).json({ error: "Rota não encontrada." });
});

// Recebe os erros que os controllers não trataram.
// O detalhe do erro nunca é enviado ao cliente.
app.use((error, req, res, next) => {
    if (error.status >= 400 && error.status < 500)
    {
        return res.status(error.status).json({ error: "Pedido inválido." });
    }

    console.error(`${req.method} ${req.path}: ${error.code || error.name}`);
    return res.status(500).json({ error: "Erro interno do servidor." });
});

module.exports = app;
