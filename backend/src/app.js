const express = require("express");
const app = express();

const projectRoutes = require("./routes/projectRoutes");
const userRoutes = require("./routes/userRoutes");

app.use(express.json());
app.use("/projects", projectRoutes);  // pedidos que começem por /projects sao encaminhados para projectRoutes.
app.use("/users", userRoutes); // pedidos que começem por /users sao encaminhados para userRoutes.

module.exports = app;