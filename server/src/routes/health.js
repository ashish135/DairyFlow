const router = require('express').Router();
const pool = require('../db/pool');

router.get('/', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'dairyflow-api', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
