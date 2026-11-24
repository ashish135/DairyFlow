const router = require("express").Router();
const pool = require("../db/pool");
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM processing_runs ORDER BY id DESC LIMIT 200",
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.body.batch_id),
      input = Number(req.body.input_litres),
      output = Number(req.body.output_litres);
    if (
      !Number.isInteger(id) ||
      id < 1 ||
      !Number.isFinite(input) ||
      input <= 0 ||
      !Number.isFinite(output) ||
      output < 0 ||
      output > input
    )
      return res.status(400).json({
        message:
          "Provide batch ID, positive input litres, and output between zero and input.",
      });
    await conn.beginTransaction();
    const [rows] = await conn.query(
      "SELECT available_litres FROM milk_batches WHERE id=? FOR UPDATE",
      [id],
    );
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ message: "Batch not found." });
    }
    if (Number(rows[0].available_litres) < input) {
      await conn.rollback();
      return res
        .status(409)
        .json({ message: "Not enough raw milk in this batch." });
    }
    const [result] = await conn.query(
      "INSERT INTO processing_runs(batch_id,input_litres,output_litres,loss_litres) VALUES(?,?,?,?)",
      [id, input, output, (input - output).toFixed(2)],
    );
    await conn.query(
      "UPDATE milk_batches SET available_litres=available_litres-? WHERE id=?",
      [input, id],
    );
    await conn.commit();
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally {
    conn.release();
  }
});
module.exports = router;
