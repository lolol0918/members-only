const pool = require("../db/pool");

async function getIndex(req, res, next) {
  try {
    const { rows } = await pool.query(`
      SELECT
        messages.id,
        messages.title,
        messages.body,
        messages.created_at,
        users.username
      FROM messages
      JOIN users ON messages.user_id = users.id
      ORDER BY messages.created_at DESC
    `);

    return res.render("index", {
      messages: rows,
      errors: [],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = getIndex;
