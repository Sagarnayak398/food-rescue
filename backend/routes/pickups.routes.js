
const express = require("express");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

const router = express.Router();

// ======================================================
// AUTHENTICATION
// ======================================================

async function verifyUser(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in first."
            });
        }

        const decoded = jwt.verify(
            authHeader.split(" ")[1],
            process.env.JWT_SECRET
        );

        if (!["DONOR", "NGO"].includes(decoded.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const [users] = await pool.execute(
            `SELECT user_id, full_name, role, account_status
             FROM users
             WHERE user_id = ?`,
            [decoded.userId]
        );

        if (
            users.length === 0 ||
            users[0].role !== decoded.role ||
            users[0].account_status !== "ACTIVE"
        ) {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        req.user = users[0];
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login session."
        });
    }
}

function verifyNgo(req, res, next) {
    if (req.user.role !== "NGO") {
        return res.status(403).json({
            success: false,
            message: "Only NGOs can manage pickups."
        });
    }

    next();
}

function verifyDonor(req, res, next) {
    if (req.user.role !== "DONOR") {
        return res.status(403).json({
            success: false,
            message: "Only donors can view their pickups."
        });
    }

    next();
}

// ======================================================
// GET APPROVED PICKUPS - NGO
// ======================================================

router.get("/ngo", verifyUser, verifyNgo, async (req, res) => {
    try {
        const [pickups] = await pool.execute(
            `SELECT
                p.pickup_id,
                p.request_id,
                p.scheduled_at,
                p.collected_at,
                p.pickup_status,
                p.pickup_notes,
                dr.donation_id,
                dr.requested_quantity,
                dr.request_status,
                d.food_name,
                d.quantity_unit,
                d.pickup_address,
                d.pickup_city,
                d.pickup_state,
                d.pickup_postal_code,
                donor.full_name AS donor_name,
                donor.email AS donor_email
             FROM pickups p
             JOIN donation_requests dr
                ON p.request_id = dr.request_id
             JOIN donations d
                ON dr.donation_id = d.donation_id
             JOIN users donor
                ON d.donor_user_id = donor.user_id
             WHERE dr.ngo_user_id = ?
               AND dr.request_status = 'APPROVED'
             ORDER BY p.created_at DESC`,
            [req.user.user_id]
        );

        return res.json({
            success: true,
            count: pickups.length,
            pickups
        });

    } catch (error) {
        console.error("NGO pickups error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load your pickups."
        });
    }
});

// ======================================================
// GET PICKUPS - DONOR
// ======================================================

router.get("/donor", verifyUser, verifyDonor, async (req, res) => {
    try {
        const [pickups] = await pool.execute(
            `SELECT
                p.pickup_id,
                p.request_id,
                p.scheduled_at,
                p.collected_at,
                p.collected_by_name,
                p.pickup_status,
                p.pickup_notes,
                dr.donation_id,
                dr.requested_quantity,
                d.food_name,
                d.quantity_unit,
                ngo.full_name AS ngo_name,
                ngo.email AS ngo_email
             FROM pickups p
             JOIN donation_requests dr
                ON p.request_id = dr.request_id
             JOIN donations d
                ON dr.donation_id = d.donation_id
             JOIN users ngo
                ON dr.ngo_user_id = ngo.user_id
             WHERE d.donor_user_id = ?
               AND dr.request_status = 'APPROVED'
             ORDER BY p.created_at DESC`,
            [req.user.user_id]
        );

        return res.json({
            success: true,
            count: pickups.length,
            pickups
        });

    } catch (error) {
        console.error("Donor pickups error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load pickup tracking."
        });
    }
});

// ======================================================
// NGO STARTS PICKUP
// ======================================================

router.patch("/:pickupId/start", verifyUser, verifyNgo, async (req, res) => {
    try {
        const pickupId = Number(req.params.pickupId);

        if (!Number.isInteger(pickupId) || pickupId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid pickup ID."
            });
        }

        const [result] = await pool.execute(
            `UPDATE pickups p
             JOIN donation_requests dr
                ON p.request_id = dr.request_id
             SET p.pickup_status = 'IN_PROGRESS'
             WHERE p.pickup_id = ?
               AND dr.ngo_user_id = ?
               AND dr.request_status = 'APPROVED'
               AND p.pickup_status = 'READY'`,
            [pickupId, req.user.user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Pickup is not ready or does not belong to your NGO."
            });
        }

        return res.json({
            success: true,
            message: "Pickup started successfully.",
            pickupStatus: "IN_PROGRESS"
        });

    } catch (error) {
        console.error("Start pickup error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to start pickup."
        });
    }
});

// ======================================================
// NGO MARKS FOOD AS COLLECTED
// ======================================================

router.patch("/:pickupId/collect", verifyUser, verifyNgo, async (req, res) => {
    try {
        const pickupId = Number(req.params.pickupId);

        if (!Number.isInteger(pickupId) || pickupId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid pickup ID."
            });
        }

        const [result] = await pool.execute(
            `UPDATE pickups p
             JOIN donation_requests dr
                ON p.request_id = dr.request_id
             SET
                p.pickup_status = 'COLLECTED',
                p.collected_at = NOW(),
                p.collected_by_name = ?
             WHERE p.pickup_id = ?
               AND dr.ngo_user_id = ?
               AND dr.request_status = 'APPROVED'
               AND p.pickup_status = 'IN_PROGRESS'`,
            [
                req.user.full_name,
                pickupId,
                req.user.user_id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Start the pickup before marking food as collected."
            });
        }

        return res.json({
            success: true,
            message: "Food marked as collected successfully.",
            pickupStatus: "COLLECTED"
        });

    } catch (error) {
        console.error("Collect food error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update collection status."
        });
    }
});

module.exports = router;
