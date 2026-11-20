const router = require('express').Router();
const pool = require('../db/pool');

const fields = ['name', 'category', 'unit', 'price', 'stock_quantity', 'description'];

function validateProduct(body) {
  if (!body.name || !body.category) return 'Product name and category are required.';
  if (!Number.isFinite(Number(body.price)) || Number(body.price) < 0) return 'Price must be zero or greater.';
  if (body.stock_quantity !== undefined && Number(body.stock_quantity) < 0) return 'Stock cannot be negative.';
  return null;
}

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Product not found.' });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const invalid = validateProduct(req.body);
    if (invalid) return res.status(400).json({ message: invalid });
    const values = fields.map((field) => req.body[field] ?? null);
    const [result] = await pool.query(
      `INSERT INTO products (${fields.join(', ')}) VALUES (?, ?, ?, ?, ?, ?)`, values
    );
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const invalid = validateProduct(req.body);
    if (invalid) return res.status(400).json({ message: invalid });
    const values = fields.map((field) => req.body[field] ?? null);
    const [result] = await pool.query(
      `UPDATE products SET ${fields.map((field) => `${field} = ?`).join(', ')} WHERE id = ?`,
      [...values, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Product not found.' });
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted.' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ message: 'This product is part of an order and cannot be deleted.' });
    }
    next(error);
  }
});

module.exports = router;
