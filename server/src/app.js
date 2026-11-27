const express = require("express");
const cors = require("cors");
const healthRoutes = require("./routes/health");
const dashboardRoutes = require("./routes/dashboard");
const productRoutes = require("./routes/products");
const customerRoutes = require("./routes/customers");
const orderRoutes = require("./routes/orders");
const farmersRoutes = require("./routes/farmers");
const collectionsRoutes = require("./routes/collections");
const qualityRoutes = require("./routes/quality");
const batchesRoutes = require("./routes/batches");
const processingRoutes = require("./routes/processing");
const deliveriesRoutes = require("./routes/deliveries");
const paymentsRoutes = require("./routes/payments");
const reportsRoutes = require("./routes/reports");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.get("/", (req, res) =>
  res.json({ name: "DairyFlow API", version: "1.0.0" }),
);
app.use("/api/health", healthRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/products", productRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/farmers", farmersRoutes);
app.use("/api/collections", collectionsRoutes);
app.use("/api/quality", qualityRoutes);
app.use("/api/batches", batchesRoutes);
app.use("/api/processing", processingRoutes);
app.use("/api/deliveries", deliveriesRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/reports", reportsRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
