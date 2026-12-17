const { validationResult } = require("express-validator");
const bcrypt = require("bcrypt");
const pool = require("../db/pool");

function getSignUp(req, res) {
    res.render("sign-up", {
        errors: []
    });
}


async function postSignUp(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render("sign-up", {
            errors: errors.array(),
        });
    }

    const {
        first_name,
        last_name,
        username,
        password
    } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `INSERT INTO users (first_name, last_name, username, password_hash)
             VALUES ($1, $2, $3, $4)`,
            [first_name, last_name, username, hashedPassword]
        );

        return res.redirect("/");
    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).render("sign-up", {
                errors: [{ msg: "Username is already taken." }]
            });
        }

        next(error);
    }
}

module.exports = {
    getSignUp,
    postSignUp
}