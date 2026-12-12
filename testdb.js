import pool from "./config/db.js";

const result = await pool.query(`
    SELECT current_database(), current_schema();
`);

console.log(result.rows);