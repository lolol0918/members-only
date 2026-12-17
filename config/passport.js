const bcrypt = require("bcrypt");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const pool = require("../db/pool");

// 1. Configure local strategy
passport.use(
    new LocalStrategy(async (username, password, done) => {
        try {
            const { rows } = await pool.query("SELECT id, username, password_hash, is_member, is_admin FROM users WHERE username = $1", [username]);
            const user = rows[0];

            if (!user) {
                return done(null, false, { message: "Incorrect username" });
            }
            const match = await bcrypt.compare(password, user.password_hash);

            if (!match) {
                // passwords do not match!
                return done(null, false, { message: "Incorrect password" })
            }
            return done(null, user);
        } catch (err) {
            return done(err);
        }
    })
);

// 2. Serialize user
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// 3. Deserialize user
passport.deserializeUser(async (id, done) => {
    try {
        const { rows } = await pool.query("SELECT id, first_name, last_name, username, is_member, is_admin FROM users WHERE id = $1", [id]);
        const user = rows[0];

        // handles if user does not exist anymore
        if (!user) {
            return done(null, false);
        }

        done(null, user);
    } catch (err) {
        done(err);
    }
});