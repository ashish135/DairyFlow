const router = require("express").Router();
const pool = require("../db/pool");
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT q.*,c.farmer_id,c.litres FROM quality_checks q JOIN milk_collections c ON c.id=q.collection_id ORDER BY q.id DESC LIMIT 200",
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  try {
    const id = Number(req.body.collection_id),
      snf = Number(req.body.snf_percent),
      status = req.body.status;
    if (
      !Number.isInteger(id) ||
      id < 1 ||
      !Number.isFinite(snf) ||
      snf < 0 ||
      snf > 100 ||
      !["Accepted", "Rejected"].includes(status) ||
      (status === "Rejected" && !String(req.body.reason || "").trim())
    )
      return res
        .status(400)
        .json({
          message:
            "Provide collection ID, SNF (0–100), Accepted/Rejected status and a rejection reason when needed.",
        });
    const [collection] = await pool.query(
      "SELECT id FROM milk_collections WHERE id=?",
      [id],
    );
    if (!collection.length)
      return res.status(404).json({ message: "Collection not found." });
    const [result] = await pool.query(
      "INSERT INTO quality_checks(collection_id,snf_percent,status,reason) VALUES (?,?,?,?)",
      [id, snf, status, req.body.reason || null],
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY")
      return res
        .status(409)
        .json({ message: "This collection has already been checked." });
    next(e);
  }
});
module.exports = router;
