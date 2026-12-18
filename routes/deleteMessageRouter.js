const { Router } = require("express");
const deleteMessageController = require("../controllers/deleteMessageController");
const isAuthenticated = require("../middleware/isAuthenticated");
const isAdmin = require("../middleware/isAdmin");

const deleteMessageRouter = Router();

deleteMessageRouter.delete(
    "/:messageId",
    isAuthenticated,
    isAdmin,
    deleteMessageController.deleteMessage
);

module.exports = deleteMessageRouter;