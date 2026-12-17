
const passport = require("passport");
const { validationResult } = require("express-validator");

function getLoginForm(req, res) {
    res.render("login", {
        errors: []
    });
}

function postLogin(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render("login", {
            errors: errors.array()
        });
    }

    passport.authenticate("local", (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.status(401).render("login", {
                errors: [{ msg: info.message }]
            });
        }

        req.logIn(user, (err) => {
            if (err) {
                return next(err);
            }

            return res.redirect("/");
        });
    })(req, res, next);
}

module.exports = {
    getLoginForm,
    postLogin
};
