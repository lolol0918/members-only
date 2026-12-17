const { Router } = require("express");
const loginController = require("../controllers/loginController");
const loginValidators = require("../validators/loginValidators");

const loginRouter = Router();

loginRouter.get("/", loginController.getLoginForm);
loginRouter.post("/", loginValidators, loginController.postLogin);

module.exports = loginRouter;