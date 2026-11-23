const router = require("express").Router();
const pool = require("../db/pool");
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM milk_batches ORDER BY id DESC LIMIT 200",
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.body.collection_id),
      code = String(req.body.batch_code || "").trim();
    if (!Number.isInteger(id) || id < 1 || !code || code.length > 40)
      return res
        .status(400)
        .json({ message: "Valid collection ID and batch code required." });
    await conn.beginTransaction();
    const [rows] = await conn.query(
      `SELECT c.litres,q.status FROM milk_collections c LEFT JOIN quality_checks q ON q.collection_id=c.id WHERE c.id=? FOR UPDATE`,
      [id],
    );
    if (!rows.length || rows[0].status !== "Accepted") {
      await conn.rollback();
      return res.status(409).json({
        message: "Only quality-approved collections can become batches.",
      });
    }
    const [result] = await conn.query(
      "INSERT INTO milk_batches(batch_code,collection_id,available_litres) VALUES (?,?,?)",
      [code, id, rows[0].litres],
    );
    await conn.commit();
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    await conn.rollback();
    if (e.code === "ER_DUP_ENTRY")
      return res
        .status(409)
        .json({ message: "Batch code or collection already used." });
    next(e);
  } finally {
    conn.release();
  }
});
module.exports = router;
