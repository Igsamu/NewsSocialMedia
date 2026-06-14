const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 17188,
  ssl: { rejectUnauthorized: false }
});

const exported = pool.promise();

// testConnection helper: used at startup to fail fast if DB unreachable
exported.testConnection = async () => {
  try {
    // simple lightweight check
    await pool.promise().query('SELECT 1');
    return true;
  } catch (e) {
    // rethrow to allow caller to decide (log/exit)
    throw e;
  }
};

module.exports = exported;

