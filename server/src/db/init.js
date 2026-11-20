const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function initializeDatabase() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const statements = schema.split(';').map((sql) => sql.trim()).filter(Boolean);
  for (const statement of statements) {
    await pool.query(statement);
  }
  const [rows] = await pool.query('SELECT COUNT(*) AS count FROM products');
  if (rows[0].count === 0) {
    const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    const seedStatements = seed.split(';').map((sql) => sql.trim()).filter(Boolean);
    for (const statement of seedStatements) await pool.query(statement);
  }
}

module.exports = initializeDatabase;
