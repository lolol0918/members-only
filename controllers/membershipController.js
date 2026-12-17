const pool = require("../db/pool");


function getJoinClub(req, res) {
    res.render("join-club", {
        errors: []
    });
}

async function postJoinClub(req, res, next) {
    const { clubPasscode } = req.body;

    // Check the passcode
    if (clubPasscode !== process.env.CLUB_PASSCODE) {
        return res.status(400).render("join-club", {
            errors: [{ msg: "Incorrect passcode." }]
        });
    }

    try {
        // Update the authenticated user's membership status
        await pool.query(
            `UPDATE users
             SET is_member = TRUE
             WHERE id = $1`,
            [req.user.id]
        );

        return res.redirect("/");
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    getJoinClub,
    postJoinClub
};