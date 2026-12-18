require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");
const pool = require("./pool");

async function main() {
    try {
        const schemaPath = path.join(__dirname, "schema.sql");
        const schema = fs.readFileSync(schemaPath, "utf8");

        await pool.query(schema);

        console.log("Database schema applied successfully.");
    } catch (error) {
        console.error("Migration failed:", error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

main();