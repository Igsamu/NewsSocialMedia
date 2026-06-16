const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT, 10) || 17188,
  ssl: { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit: 10, // Ajuste sano por defecto
  queueLimit: 0
});

const poolPromise = pool.promise();

poolPromise.testConnection = async () => {
  try {
    await poolPromise.query('SELECT 1');
    return true;
  } catch (e) {
    throw e;
  }
};

module.exports = poolPromise;