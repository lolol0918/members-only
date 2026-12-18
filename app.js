require("dotenv").config();
const path = require("node:path");
const express = require("express");
const app = express();

app.set("trust proxy", 1);

const { csrfSync } = require("csrf-sync");
const {
    generateToken,
    csrfSynchronisedProtection
} = csrfSync({
    getTokenFromRequest: (req) => req.body._csrf
});

const methodOverride = require("method-override");
const session = require("express-session");
const passport = require("passport");
const sessionStore = require("./db/sessionStore");

require("./config/passport");

const signUpRouter = require("./routes/signUpRouter");
const loginRouter = require("./routes/loginRouter");
const membershipRouter = require("./routes/membershipRouter");
const createMessageRouter = require("./routes/createMessageRouter");
const logoutRouter = require("./routes/logoutRouter");
const adminRouter = require("./routes/adminRouter");
const deleteMessageRouter = require("./routes/deleteMessageRouter");
const getIndex = require("./controllers/indexController");

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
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

app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    next();
});

app.use((req, res, next) => {
    res.locals.csrfToken = generateToken(req);
    next();
});

app.get("/health", (req, res) => {
    res.status(200).send("OK");
});

app.use(csrfSynchronisedProtection);

app.use("/sign-up", signUpRouter);
app.use("/login", loginRouter);
app.use("/log-out", logoutRouter);
app.use("/join-club", membershipRouter);
app.use("/create-message", createMessageRouter);
app.use("/become-admin", adminRouter);
app.use("/messages", deleteMessageRouter);

app.get("/", getIndex);

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Listening on ${PORT}`);
});