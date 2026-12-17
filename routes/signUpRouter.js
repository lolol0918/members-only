const { Router } = require("express");
const signUpController = require("../controllers/signUpController");
const signUpValidators = require("../validators/signUpValidators");

const signUpRouter = Router();

signUpRouter.get("/", signUpController.getSignUp);
signUpRouter.post("/", signUpValidators, signUpController.postSignUp);

module.exports = signUpRouter;