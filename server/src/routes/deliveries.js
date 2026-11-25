const router = require("express").Router();
const pool = require("../db/pool");
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT d.*,o.customer_id FROM deliveries d JOIN orders o ON o.id=d.order_id ORDER BY d.id DESC",
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  try {
    const id = Number(req.body.order_id),
      driver = String(req.body.driver_name || "").trim();
    if (!Number.isInteger(id) || id < 1 || !driver)
      return res
        .status(400)
        .json({ message: "Order ID and driver name required." });
    const [orders] = await pool.query("SELECT status FROM orders WHERE id=?", [
      id,
    ]);
    if (!orders.length)
      return res.status(404).json({ message: "Order not found." });
    if (orders[0].status === "Cancelled")
      return res
        .status(409)
        .json({ message: "Cannot dispatch a cancelled order." });
    const [result] = await pool.query(
      "INSERT INTO deliveries(order_id,driver_name) VALUES(?,?)",
      [id, driver],
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY")
      return res
        .status(409)
        .json({ message: "Delivery already exists for this order." });
    next(e);
  }
});
router.patch("/:id/status", async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!["Pending", "Dispatched", "Delivered", "Failed"].includes(status))
      return res.status(400).json({ message: "Invalid delivery status." });
    const [result] = await pool.query(
      "UPDATE deliveries SET status=?,notes=? WHERE id=?",
      [status, req.body.notes || null, req.params.id],
    );
    if (!result.affectedRows)
      return res.status(404).json({ message: "Delivery not found." });
    res.json({ updated: true });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
