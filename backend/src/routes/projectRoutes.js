const express = require("express");
const router = express.Router();
const projectService = require("../services/projectService");
const projectController = require("../controllers/projectController");

//GET /projects
router.get("/", projectController.getProjects);

//GET /projects/:id
router.get("/:id", projectController.getProjectById);

//POST /projects
router.post("/", projectController.createProject);

//PUT /projects/:id
router.put("/:id", projectController.updateProject);

//DELETE /projects/:id
router.delete("/:id", projectController.deleteProject);

module.exports = router;