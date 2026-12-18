const { Pool } = require("pg");


// u can change the connection string depending on your own .env files
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

module.exports = pool;