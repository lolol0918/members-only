const pool = require("../db/pool");

async function deleteMessage(req, res, next) {
    const { messageId } = req.params;

    try {
        await pool.query("DELETE FROM messages WHERE id = $1", [messageId]);
        return res.redirect("/");
    } catch (err) {
        return next(err);
    }
}

module.exports = { deleteMessage };