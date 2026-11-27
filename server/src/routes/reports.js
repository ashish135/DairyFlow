const router = require("express").Router();
const pool = require("../db/pool");
router.get("/daily", async (req, res, next) => {
  try {
    const date = req.query.date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || ""))
      return res.status(400).json({ message: "Use date=YYYY-MM-DD." });
    const [[collections]] = await pool.query(
      "SELECT COUNT(*) AS count,COALESCE(SUM(litres),0) AS litres,COALESCE(SUM(total_amount),0) AS amount FROM milk_collections WHERE collection_date=?",
      [date],
    );
    const [[quality]] = await pool.query(
      `SELECT COUNT(*) AS accepted FROM quality_checks q JOIN milk_collections c ON c.id=q.collection_id WHERE c.collection_date=? AND q.status='Accepted'`,
      [date],
    );
    res.json({ date, collections, quality });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
