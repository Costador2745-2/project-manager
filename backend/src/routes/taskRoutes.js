const express = require("express");
const taskController = require("../controllers/taskController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router({ mergeParams: true });
router.use(requireAuth);
router.get("/", taskController.getTasks);
router.get("/:taskId", taskController.getTask);
router.post("/", taskController.createTask);
router.put("/:taskId", taskController.updateTask);
router.delete("/:taskId", taskController.deleteTask);

module.exports = router;
