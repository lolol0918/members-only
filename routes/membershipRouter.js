const { Router } = require("express");
const membershipController = require("../controllers/membershipController");
const isAuthenticated = require("../middleware/isAuthenticated");

const membershipRouter = Router();

membershipRouter.get("/", isAuthenticated, membershipController.getJoinClub);
membershipRouter.post("/", isAuthenticated, membershipController.postJoinClub);

module.exports = membershipRouter;