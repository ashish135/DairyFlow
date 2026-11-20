const app = require('./app');
const pool = require('./db/pool');
const initializeDatabase = require('./db/init');
const { port, autoInit } = require('./config/env');

async function start() {
  try {
    if (autoInit) await initializeDatabase();
    await pool.query('SELECT 1');
    app.listen(port, () => console.log(`DairyFlow API listening on port ${port}`));
  } catch (error) {
    console.error('Unable to start API:', error.message);
    process.exit(1);
  }
}

start();

process.on('SIGTERM', async () => {
  await pool.end();
  process.exit(0);
});
