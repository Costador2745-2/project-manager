const express = require("express");
const router = express.Router();

const projectController = require("../controllers/projectController");
const { requireAuth } = require("../middleware/auth");

// O middleware valida o JWT e disponibiliza o utilizador em req.user.
router.use(requireAuth);

router.get("/", projectController.getProjects);

router.get("/:id", projectController.getProjectById);

router.post("/", projectController.createProject);

router.put("/:id", projectController.updateProject);

router.delete("/:id", projectController.deleteProject);

module.exports = router;