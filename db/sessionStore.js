const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const pool = require("./pool");

const sessionStore = new pgSession({
    pool: pool,
    createTableIfMissing: true,
});

module.exports = sessionStore;