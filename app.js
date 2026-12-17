require("dotenv").config();
const express = require("express");
const app = express();
const port = 3000;

const signUpRouter = require("./routes/signUpRouter");

app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(express.static("public"));

app.use("/sign-up", signUpRouter);

app.get("/", (req, res) => {
    res.send("Members Only");
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});