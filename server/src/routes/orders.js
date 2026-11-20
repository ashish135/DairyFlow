const router = require('express').Router();
const pool = require('../db/pool');

router.get('/', async (req, res, next) => {
  try {
    const [orders] = await pool.query(`
      SELECT o.*, c.name AS customer_name, c.phone AS customer_phone
      FROM orders o JOIN customers c ON c.id = o.customer_id
      ORDER BY o.created_at DESC LIMIT 100
    `);
    for (const order of orders) {
      const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      order.items = items;
    }
    res.json(orders);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const { customer_id, items, notes } = req.body;
    if (!customer_id || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Choose a customer and at least one product.' });
    }
    await connection.beginTransaction();
    const [customer] = await connection.query('SELECT id FROM customers WHERE id = ?', [customer_id]);
    if (!customer.length) {
      await connection.rollback();
      return res.status(400).json({ message: 'Selected customer does not exist.' });
    }

    let total = 0;
    const lines = [];
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!item.product_id || !Number.isFinite(quantity) || quantity <= 0) {
        await connection.rollback();
        return res.status(400).json({ message: 'Each order line needs a product and positive quantity.' });
      }
      const [products] = await connection.query(
        'SELECT * FROM products WHERE id = ? FOR UPDATE', [item.product_id]
      );
      if (!products.length) {
        await connection.rollback();
        return res.status(400).json({ message: `Product ${item.product_id} was not found.` });
      }
      const product = products[0];
      if (Number(product.stock_quantity) < quantity) {
        await connection.rollback();
        return res.status(409).json({ message: `Not enough stock for ${product.name}.` });
      }
      const lineTotal = Number(product.price) * quantity;
      total += lineTotal;
      lines.push({ product, quantity, lineTotal });
    }

    const [orderResult] = await connection.query(
      'INSERT INTO orders (customer_id, total_amount, notes) VALUES (?, ?, ?)',
      [customer_id, total.toFixed(2), notes || null]
    );
    for (const line of lines) {
      await connection.query(
        `INSERT INTO order_items
          (order_id, product_id, product_name, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderResult.insertId, line.product.id, line.product.name, line.quantity,
          line.product.price, line.lineTotal.toFixed(2)]
      );
      await connection.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [line.quantity, line.product.id]
      );
    }
    await connection.commit();
    const [created] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderResult.insertId]);
    res.status(201).json({ ...created[0], items: lines.map((line) => ({
      product_name: line.product.name, quantity: line.quantity, line_total: line.lineTotal
    })) });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

router.patch('/:id/status', async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid order status.' });
    await connection.beginTransaction();
    const [orders] = await connection.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!orders.length) {
      await connection.rollback();
      return res.status(404).json({ message: 'Order not found.' });
    }
    const order = orders[0];
    if (order.status === 'Cancelled' && status !== 'Cancelled') {
      await connection.rollback();
      return res.status(409).json({ message: 'A cancelled order cannot be reopened in this MVP.' });
    }
    if (status === 'Cancelled' && order.status !== 'Cancelled') {
      const [items] = await connection.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [order.id]);
      for (const item of items) {
        await connection.query('UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?',
          [item.quantity, item.product_id]);
      }
    }
    await connection.query('UPDATE orders SET status = ? WHERE id = ?', [status, order.id]);
    await connection.commit();
    res.json({ message: `Order marked ${status.toLowerCase()}.` });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

module.exports = router;
