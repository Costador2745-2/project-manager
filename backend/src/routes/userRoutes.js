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

router.post("/", createUserController);
router.get("/", getUsersController);
router.get("/:id", getUserByIdController);
router.put("/:id", updateUserController);
router.delete("/:id", deleteUserController);

module.exports = router;
