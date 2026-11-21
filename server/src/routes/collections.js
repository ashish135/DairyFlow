const router = require("express").Router();
const pool = require("../db/pool");
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, f.name AS farmer_name FROM milk_collections c JOIN farmers f ON f.id=c.farmer_id ORDER BY c.collection_date DESC,c.id DESC LIMIT 200`,
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  try {
    const { farmer_id, collection_date, shift } = req.body;
    const litres = Number(req.body.litres),
      fat = Number(req.body.fat_percent),
      rate = Number(req.body.rate_per_litre);
    if (
      !Number.isInteger(Number(farmer_id)) ||
      Number(farmer_id) < 1 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(collection_date || "") ||
      !["Morning", "Evening"].includes(shift) ||
      !Number.isFinite(litres) ||
      litres <= 0 ||
      !Number.isFinite(fat) ||
      fat < 0 ||
      fat > 100 ||
      !Number.isFinite(rate) ||
      rate < 0
    )
      return res
        .status(400)
        .json({
          message:
            "Enter a farmer, date, shift, positive litres, fat 0–100 and a non-negative rate.",
        });
    const [farmer] = await pool.query("SELECT id FROM farmers WHERE id=?", [
      farmer_id,
    ]);
    if (!farmer.length)
      return res.status(404).json({ message: "Farmer not found." });
    const [result] = await pool.query(
      "INSERT INTO milk_collections (farmer_id,collection_date,shift,litres,fat_percent,rate_per_litre,total_amount) VALUES (?,?,?,?,?,?,?)",
      [
        farmer_id,
        collection_date,
        shift,
        litres,
        fat,
        rate,
        (litres * rate).toFixed(2),
      ],
    );
    res
      .status(201)
      .json({ id: result.insertId, total_amount: (litres * rate).toFixed(2) });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
