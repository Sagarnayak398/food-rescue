const express = require("express");
const { pool } = require("../config/db");

const router = express.Router();

const FEEDBACK_PREFIX_REGEX = /^\[Feedback\s*\|\s*([1-5])★\s*\|\s*([^\]]+)\]\s*(.*)$/;

function parseFeedbackSubject(rawSubject) {
  const match = FEEDBACK_PREFIX_REGEX.exec(String(rawSubject || "").trim());
  if (!match) {
    return {
      rating: 5,
      role: "Community",
      title: String(rawSubject || "Platform Feedback").trim()
    };
  }

  return {
    rating: Number(match[1]) || 5,
    role: match[2].trim() || "Community",
    title: match[3].trim() || "Platform Feedback"
  };
}

// Public platform impact statistics
router.get("/stats", async (req, res) => {
  try {
    const [[donationStats]] = await pool.execute(`
      SELECT
        COUNT(*) AS total_donations,
        SUM(CASE WHEN status = 'AVAILABLE' AND safe_pickup_until > NOW() THEN 1 ELSE 0 END) AS available_donations,
        SUM(CASE WHEN status IN ('COLLECTED', 'COMPLETED') THEN 1 ELSE 0 END) AS completed_rescues,
        COALESCE(SUM(CASE WHEN status IN ('COLLECTED', 'COMPLETED') THEN quantity ELSE 0 END), 0) AS rescued_quantity,
        COALESCE(SUM(quantity), 0) AS total_listed_quantity
      FROM donations
    `);

    const [[userStats]] = await pool.execute(`
      SELECT
        SUM(CASE WHEN role = 'DONOR' AND account_status = 'ACTIVE' THEN 1 ELSE 0 END) AS active_donors,
        SUM(CASE WHEN role = 'NGO' AND account_status IN ('ACTIVE', 'PENDING') THEN 1 ELSE 0 END) AS ngo_partners
      FROM users
    `);

    const [[categoryStats]] = await pool.execute(`
      SELECT COUNT(*) AS active_categories
      FROM food_categories
      WHERE is_active = TRUE
    `);

    return res.json({
      success: true,
      stats: {
        totalDonations: Number(donationStats?.total_donations || 0),
        availableDonations: Number(donationStats?.available_donations || 0),
        completedRescues: Number(donationStats?.completed_rescues || 0),
        rescuedQuantity: Number(donationStats?.rescued_quantity || 0),
        totalListedQuantity: Number(donationStats?.total_listed_quantity || 0),
        activeDonors: Number(userStats?.active_donors || 0),
        ngoPartners: Number(userStats?.ngo_partners || 0),
        activeCategories: Number(categoryStats?.active_categories || 0)
      }
    });
  } catch (error) {
    console.error("Public stats error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load platform statistics."
    });
  }
});

// Public preview of currently available food donations (non-sensitive fields only)
router.get("/donations", async (req, res) => {
  try {
    const [donations] = await pool.execute(`
      SELECT
        d.donation_id,
        d.food_name,
        d.description,
        d.quantity,
        d.quantity_unit,
        d.safe_pickup_until,
        d.storage_method,
        d.pickup_city,
        d.pickup_state,
        d.created_at,
        c.category_name
      FROM donations d
      JOIN food_categories c
        ON d.category_id = c.category_id
      WHERE d.status = 'AVAILABLE'
        AND d.quantity > 0
        AND d.safe_pickup_until > NOW()
      ORDER BY d.created_at DESC
      LIMIT 12
    `);

    return res.json({
      success: true,
      count: donations.length,
      donations
    });
  } catch (error) {
    console.error("Public donations error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load available food listings."
    });
  }
});

// Public feedback list (stored in contact_messages)
router.get("/feedback", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        message_id,
        sender_name,
        subject,
        message,
        created_at
      FROM contact_messages
      WHERE subject LIKE '[Feedback%'
      ORDER BY created_at DESC, message_id DESC
      LIMIT 12
    `);

    const feedback = rows.map(row => {
      const parsed = parseFeedbackSubject(row.subject);
      return {
        id: row.message_id,
        name: row.sender_name,
        role: parsed.role,
        rating: parsed.rating,
        title: parsed.title,
        message: row.message,
        createdAt: row.created_at
      };
    });

    return res.json({
      success: true,
      count: feedback.length,
      feedback
    });
  } catch (error) {
    console.error("Fetch public feedback error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load community feedback."
    });
  }
});

// Submit public feedback into contact_messages
router.post("/feedback", async (req, res) => {
  try {
    const {
      senderName,
      senderEmail,
      role,
      rating,
      subject,
      message
    } = req.body || {};

    const cleanName = String(senderName || "").trim();
    const cleanEmail = String(senderEmail || "").trim().toLowerCase();
    const cleanRole = String(role || "Visitor").trim().slice(0, 30);
    const cleanSubject = String(subject || "Platform Experience").trim();
    const cleanMessage = String(message || "").trim();
    const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name (at least 2 characters)."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (!cleanMessage || cleanMessage.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Please share a feedback message of at least 8 characters."
      });
    }

    const formattedSubject = `[Feedback | ${numericRating}★ | ${cleanRole}] ${cleanSubject}`.slice(0, 180);

    const [result] = await pool.execute(
      `INSERT INTO contact_messages
        (sender_name, sender_email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [
        cleanName.slice(0, 120),
        cleanEmail.slice(0, 190),
        formattedSubject,
        cleanMessage.slice(0, 2000)
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Thank you! Your feedback has been saved.",
      item: {
        id: result.insertId,
        name: cleanName.slice(0, 120),
        role: cleanRole,
        rating: numericRating,
        title: cleanSubject,
        message: cleanMessage.slice(0, 2000),
        createdAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error("Submit feedback error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to save feedback right now. Please try again."
    });
  }
});

module.exports = router;
