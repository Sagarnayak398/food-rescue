const express = require("express");
const { testDatabaseConnection } = require("../config/db");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FoodRescue API is running.",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString()
  });
});

router.get("/db", async (req, res, next) => {
  try {
    await testDatabaseConnection();
    res.json({ success: true, message: "Database connected successfully." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
