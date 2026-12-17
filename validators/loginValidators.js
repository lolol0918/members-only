const { body } = require("express-validator");

const loginValidators = [
    body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required.")
        .isLength({ max: 50 })
        .withMessage("Username must not exceed 50 characters."),

    body("password")
        .notEmpty()
        .withMessage("Password is required.")
];

module.exports = loginValidators;