const express = require("express");
const { rateLimit } = require("express-rate-limit");
const authController = require("../controllers/authController");

const router = express.Router();

// Máximo de 10 tentativas de login falhadas por IP a cada 15 minutos.
const loginLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { error: "Demasiadas tentativas de login. Tenta novamente mais tarde." }
});

//POST /auth/login
router.post("/login", loginLimit, authController.login);

module.exports = router;
