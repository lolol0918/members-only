const { Router } = require("express");
const membershipController = require("../controllers/membershipController");

const membershipRouter = Router();

membershipRouter.get("/", membershipController.getJoinClub);
membershipRouter.post("/", membershipController.postJoinClub);

module.exports = membershipRouter;