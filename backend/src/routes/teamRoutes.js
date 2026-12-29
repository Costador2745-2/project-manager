const express = require("express");
const teamController = require("../controllers/teamController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);
router.get("/", teamController.getTeams);
router.get("/:id", teamController.getTeamById);
router.post("/", teamController.createTeam);
router.put("/:id", teamController.updateTeam);
router.delete("/:id", teamController.deleteTeam);
router.post("/:id/members", teamController.addMember);
router.delete("/:id/members/:userId", teamController.removeMember);

module.exports = router;
