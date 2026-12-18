const { Router } = require("express");
const createMessageController = require("../controllers/createMessageController");

const createMessageRouter = Router();

createMessageRouter.get("/", createMessageController.getCreateMessage);
createMessageRouter.post("/", createMessageController.postCreateMessage);

module.exports = createMessageRouter;