const router = require("express").Router();
const pool = require("../db/pool");
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM farmers ORDER BY name");
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name || name.length > 120)
      return res
        .status(400)
        .json({ message: "Farmer name is required (max 120 characters)." });
    const [result] = await pool.query(
      "INSERT INTO farmers (name,phone,village) VALUES (?,?,?)",
      [name, req.body.phone || null, req.body.village || null],
    );
    res.status(201).json({ id: result.insertId, name });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
