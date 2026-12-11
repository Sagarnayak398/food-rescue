
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const donationRoutes = require("./routes/donations.routes");
const pickupRoutes = require("./routes/pickups.routes");
const publicRoutes = require("./routes/public.routes");

const {
  pool,
  testDatabaseConnection
} = require("./config/db");

const app = express();
const PORT = Number(process.env.PORT || 5000);

const allowedOrigins = (
  process.env.FRONTEND_ORIGIN || "http://127.0.0.1:5500"
)
  .split(",")
  .map(origin => origin.trim());

app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    // Allow tools such as curl/Postman without an Origin header.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  }
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Home route
app.get("/", (req, res) => {
  res.json({
    name: "FoodRescue API",
    version: "1.0.0",
    docs: "See README.md"
  });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/pickups", pickupRoutes);
app.use("/api/public", publicRoutes);

// Automatically expire donations whose pickup deadline has passed
async function expireDonations() {
  try {
    const [result] = await pool.execute(`
            UPDATE donations
            SET status = 'EXPIRED'
            WHERE status = 'AVAILABLE'
            AND safe_pickup_until <= NOW()
        `);

    if (result.affectedRows > 0) {
      console.log(
        `${result.affectedRows} expired donation(s) updated.`
      );
    }

  } catch (error) {
    console.error(
      "Automatic donation expiry failed:",
      error.message
    );
  }
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found."
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error(error.message);

  const status =
    error.message === "Origin not allowed by CORS" ? 403 : 500;

  res.status(status).json({
    success: false,
    message: status === 403
      ? "Request origin is not allowed."
      : "An unexpected server error occurred."
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`FoodRescue API running on http://localhost:${PORT}`);

  try {
    await testDatabaseConnection();

    console.log("Database connected successfully.");

    // Check expired donations immediately after database connection.
    await expireDonations();

    // Repeat the check every 60 seconds.
    setInterval(expireDonations, 60 * 1000);

    console.log("Automatic donation expiry is active.");

  } catch (error) {
    console.error(
      "Database connection failed:",
      error.message
    );

    console.error(
      "Check MySQL is running and backend/.env has the correct credentials."
    );
  }
});
