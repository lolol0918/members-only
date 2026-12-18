const pool = require("../db/pool");

function getBecomeAdmin(req, res) {
    if (req.user.is_admin) {
        return res.redirect("/");
    }

    res.render("become-admin", {
        errors: []
    });
}

async function postBecomeAdmin(req, res, next) {
    const { adminPasscode } = req.body;

    if (req.user.is_admin) {
        return res.redirect("/");
    }

    if (!process.env.ADMIN_PASSCODE) {
        return next(new Error("ADMIN_PASSCODE is not configured."));
    }

    if (adminPasscode !== process.env.ADMIN_PASSCODE) {
        return res.status(400).render("become-admin", {
            errors: [{ msg: "Incorrect admin passcode." }]
        });
    }

    try {
        await pool.query(
            `UPDATE users
             SET is_admin = TRUE
             WHERE id = $1`,
            [req.user.id]
        );

        return res.redirect("/");
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    getBecomeAdmin,
    postBecomeAdmin
};