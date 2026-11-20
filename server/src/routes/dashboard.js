const router = require('express').Router();
const pool = require('../db/pool');

router.get('/', async (req, res, next) => {
  try {
    const [[productStats]] = await pool.query(
      'SELECT COUNT(*) AS product_count, COALESCE(SUM(stock_quantity), 0) AS stock_units FROM products'
    );
    const [[customerStats]] = await pool.query('SELECT COUNT(*) AS customer_count FROM customers');
    const [[orderStats]] = await pool.query(`
      SELECT COUNT(*) AS order_count,
        COALESCE(SUM(CASE WHEN DATE(created_at) = CURDATE() AND status <> 'Cancelled'
          THEN total_amount ELSE 0 END), 0) AS today_sales,
        SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) AS today_orders
      FROM orders
    `);
    const [recentOrders] = await pool.query(`
      SELECT o.id, o.total_amount, o.status, o.created_at, c.name AS customer_name
      FROM orders o JOIN customers c ON c.id = o.customer_id
      ORDER BY o.created_at DESC LIMIT 5
    `);
    res.json({ ...productStats, ...customerStats, ...orderStats, recentOrders });
  } catch (error) { next(error); }
});

module.exports = router;
