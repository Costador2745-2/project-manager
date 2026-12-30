const express = require("express");
const router = express.Router();

const
{
    createUserController,
    getUsersController,
    getUserByIdController,
    updateUserController,
    deleteUserController
} = require("../controllers/userController");

const
{
    requireAuth,
    requireAdmin,
    requireSelfOrAdmin
} = require("../middleware/auth");

// O registo é público; as restantes operações exigem autenticação e autorização.
router.post("/", createUserController);
router.get("/", requireAuth, requireAdmin, getUsersController);
router.get("/:id", requireAuth, requireSelfOrAdmin, getUserByIdController);
router.put("/:id", requireAuth, requireSelfOrAdmin, updateUserController);
router.delete("/:id", requireAuth, requireSelfOrAdmin, deleteUserController);

module.exports = router;
