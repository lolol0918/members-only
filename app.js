require("dotenv").config();
const path = require("node:path");
const express = require("express");
const app = express();
const port = 3000;

const session = require("express-session");
const passport = require("passport");
const sessionStore = require("./db/sessionStore");

require("./config/passport");

const signUpRouter = require("./routes/signUpRouter");
const loginRouter = require("./routes/loginRouter");
const membershipRouter = require("./routes/membershipRouter");
const createMessageRouter = require("./routes/createMessageRouter");
const getIndex = require("./controllers/indexController");

app.use(express.urlencoded({ extended: true }));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static("public"));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}));

app.use(passport.initialize());
app.use(passport.session());

app.use("/sign-up", signUpRouter);
app.use("/login", loginRouter);
app.use("/join-club", membershipRouter);
app.use("/create-message", createMessageRouter);

app.get("/", getIndex);

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});