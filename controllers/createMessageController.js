const pool = require("../db/pool");

function getCreateMessage(req, res) {
    res.render("create-message", {
        errors: []
    });
}

async function postCreateMessage(req, res, next) {
    const { title, body } = req.body;

    try {
        await pool.query(
            `INSERT INTO messages (user_id, title, body)
             VALUES ($1, $2, $3)`,
            [req.user.id, title, body]
        );

        return res.redirect("/");
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getCreateMessage,
    postCreateMessage
}