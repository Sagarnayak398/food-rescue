
const express = require("express");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

const router = express.Router();

const allowedUnits = [
    "KG", "PACKETS", "MEALS", "BOXES", "LITRES", "ITEMS"
];

const allowedStorageMethods = [
    "ROOM_TEMPERATURE",
    "KEEP_HOT",
    "REFRIGERATED",
    "FROZEN",
    "COOL_DRY_PLACE"
];

// ======================================================
// DATE AND TIME HELPERS - INDIAN STANDARD TIME
// ======================================================

function parseISTDateTime(value) {
    if (!value || typeof value !== "string") return null;

    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);

    if (!match) return null;

    const [, year, month, day, hour, minute] = match;

    const checkDate = new Date(Date.UTC(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute)
    ));

    if (
        checkDate.getUTCFullYear() !== Number(year) ||
        checkDate.getUTCMonth() !== Number(month) - 1 ||
        checkDate.getUTCDate() !== Number(day) ||
        checkDate.getUTCHours() !== Number(hour) ||
        checkDate.getUTCMinutes() !== Number(minute)
    ) {
        return null;
    }

    return new Date(
        `${year}-${month}-${day}T${hour}:${minute}:00+05:30`
    );
}

function mysqlDate(value) {
    return value ? value.replace("T", " ") + ":00" : null;
}

// ======================================================
// DONOR AUTHENTICATION
// ======================================================

async function verifyDonor(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in first."
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "DONOR") {
            return res.status(403).json({
                success: false,
                message: "Only donors can manage food donations."
            });
        }

        const [users] = await pool.execute(
            `SELECT user_id, role, account_status
             FROM users
             WHERE user_id = ?`,
            [decoded.userId]
        );

        if (
            users.length === 0 ||
            users[0].role !== "DONOR" ||
            users[0].account_status !== "ACTIVE"
        ) {
            return res.status(403).json({
                success: false,
                message: "Your donor account is not active."
            });
        }

        req.user = users[0];
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login session. Please log in again."
        });
    }
}

// ======================================================
// NGO AUTHENTICATION
// ======================================================

async function verifyNgo(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in first."
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "NGO") {
            return res.status(403).json({
                success: false,
                message: "Only NGOs can view available donations."
            });
        }

        const [users] = await pool.execute(
            `SELECT user_id, role, account_status
             FROM users
             WHERE user_id = ?`,
            [decoded.userId]
        );

        if (
            users.length === 0 ||
            users[0].role !== "NGO" ||
            users[0].account_status !== "ACTIVE"
        ) {
            return res.status(403).json({
                success: false,
                message: "Your NGO account is pending approval or inactive."
            });
        }

        req.user = users[0];
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login session. Please log in again."
        });
    }
}

// ======================================================
// ADD NEW FOOD DONATION - DONOR
// ======================================================

router.post("/", verifyDonor, async (req, res) => {
    try {
        const {
            foodName,
            categoryId,
            description,
            quantity,
            quantityUnit,
            preparedAt,
            safePickupUntil,
            storageMethod,
            storageInstructions,
            allergenInformation,
            pickupAddress,
            pickupCity,
            pickupState,
            pickupPostalCode,
            specialInstructions
        } = req.body;

        if (
            !foodName || !categoryId ||
            quantity === undefined || quantity === null || quantity === "" ||
            !quantityUnit || !safePickupUntil ||
            !storageMethod || !pickupAddress || !pickupCity
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        const parsedQuantity = Number(quantity);
        const parsedCategoryId = Number(categoryId);

        if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero."
            });
        }

        if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid food category."
            });
        }

        if (!allowedUnits.includes(quantityUnit)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid quantity unit."
            });
        }

        if (!allowedStorageMethods.includes(storageMethod)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid storage method."
            });
        }

        const currentTime = new Date();
        const pickupDeadline = parseISTDateTime(safePickupUntil);

        if (!pickupDeadline || pickupDeadline <= currentTime) {
            return res.status(400).json({
                success: false,
                message: "Safe pickup deadline must be a valid future date and time."
            });
        }

        let preparationDate = null;

        if (preparedAt) {
            preparationDate = parseISTDateTime(preparedAt);

            if (!preparationDate) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid preparation date and time."
                });
            }

            if (preparationDate > currentTime) {
                return res.status(400).json({
                    success: false,
                    message: "Preparation date cannot be in the future."
                });
            }

            if (pickupDeadline <= preparationDate) {
                return res.status(400).json({
                    success: false,
                    message: "Pickup deadline must be after preparation time."
                });
            }
        }

        if (parsedCategoryId === 1 && !preparedAt) {
            return res.status(400).json({
                success: false,
                message: "Please enter the preparation date and time for prepared meals."
            });
        }

        const [categories] = await pool.execute(
            `SELECT category_id
             FROM food_categories
             WHERE category_id = ? AND is_active = TRUE`,
            [parsedCategoryId]
        );

        if (categories.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Selected food category is not available."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO donations (
                donor_user_id,
                category_id,
                food_name,
                description,
                quantity,
                quantity_unit,
                prepared_at,
                safe_pickup_until,
                storage_instructions,
                storage_method,
                allergen_information,
                pickup_address,
                pickup_city,
                pickup_state,
                pickup_postal_code,
                special_instructions,
                status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'AVAILABLE')`,
            [
                req.user.user_id,
                parsedCategoryId,
                foodName.trim(),
                description || null,
                parsedQuantity,
                quantityUnit,
                mysqlDate(preparedAt),
                mysqlDate(safePickupUntil),
                storageInstructions || null,
                storageMethod,
                allergenInformation || null,
                pickupAddress.trim(),
                pickupCity.trim(),
                pickupState || null,
                pickupPostalCode || null,
                specialInstructions || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Food donation added successfully!",
            donationId: result.insertId
        });

    } catch (error) {
        console.error("Add donation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add donation. Please try again."
        });
    }
});

// ======================================================
// GET DONATIONS BELONGING TO LOGGED-IN DONOR
// ======================================================

router.get("/my", verifyDonor, async (req, res) => {
    try {
        const [donations] = await pool.execute(
            `SELECT
                d.donation_id,
                d.food_name,
                d.description,
                d.quantity,
                d.quantity_unit,
                d.prepared_at,
                d.safe_pickup_until,
                d.storage_method,
                d.storage_instructions,
                d.pickup_city,
                d.status,
                d.created_at,
                c.category_name
             FROM donations d
             JOIN food_categories c
                ON d.category_id = c.category_id
             WHERE d.donor_user_id = ?
             ORDER BY d.created_at DESC`,
            [req.user.user_id]
        );

        return res.json({ success: true, donations });

    } catch (error) {
        console.error("Fetch donations error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your donations."
        });
    }
});

// ======================================================
// GET AVAILABLE FOOD DONATIONS - NGO
// ======================================================

router.get("/available", verifyNgo, async (req, res) => {
    try {
        const [donations] = await pool.execute(
            `SELECT
                d.donation_id,
                d.food_name,
                d.description,
                d.quantity,
                d.quantity_unit,
                d.prepared_at,
                d.safe_pickup_until,
                d.storage_method,
                d.storage_instructions,
                d.allergen_information,
                d.pickup_address,
                d.pickup_city,
                d.pickup_state,
                d.pickup_postal_code,
                d.special_instructions,
                d.status,
                d.created_at,
                c.category_name,
                mydr.request_id AS my_request_id,
                mydr.request_status AS my_request_status,
                mydr.requested_quantity AS my_requested_quantity
             FROM donations d
             JOIN food_categories c
                ON d.category_id = c.category_id
             LEFT JOIN donation_requests mydr
                ON mydr.request_id = (
                    SELECT dr.request_id
                    FROM donation_requests dr
                    WHERE dr.donation_id = d.donation_id
                      AND dr.ngo_user_id = ?
                    ORDER BY dr.created_at DESC, dr.request_id DESC
                    LIMIT 1
                )
             WHERE d.status = 'AVAILABLE'
               AND d.quantity > 0
               AND d.safe_pickup_until > NOW()
             ORDER BY d.created_at DESC`,
            [req.user.user_id]
        );

        return res.json({
            success: true,
            count: donations.length,
            donations
        });

    } catch (error) {
        console.error("Fetch available donations error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve available donations."
        });
    }
});

// ======================================================
// NEW: GET APPROVED PICKUPS FOR LOGGED-IN NGO
// ======================================================

router.get("/approved-pickups", verifyNgo, async (req, res) => {
    try {
        const [pickups] = await pool.execute(
            `SELECT
                dr.request_id,
                dr.donation_id,
                dr.requested_quantity,
                dr.request_message,
                dr.request_status,
                dr.created_at AS requested_at,
                dr.reviewed_at,

                d.food_name,
                d.description,
                d.quantity_unit,
                d.safe_pickup_until,
                d.storage_method,
                d.pickup_address,
                d.pickup_city,
                d.pickup_state,
                d.pickup_postal_code,
                d.special_instructions,

                donor.full_name AS donor_name,
                donor.email AS donor_email,

                p.pickup_status

             FROM donation_requests dr

             JOIN donations d
                ON dr.donation_id = d.donation_id

             JOIN users donor
                ON d.donor_user_id = donor.user_id

             LEFT JOIN pickups p
                ON p.request_id = dr.request_id

             WHERE dr.ngo_user_id = ?
               AND dr.request_status = 'APPROVED'

             ORDER BY dr.reviewed_at DESC, dr.created_at DESC`,
            [req.user.user_id]
        );

        return res.json({
            success: true,
            count: pickups.length,
            pickups
        });

    } catch (error) {
        console.error("Fetch NGO approved pickups error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your approved pickups."
        });
    }
});

// ======================================================
// NGO REQUESTS A FOOD DONATION
// ======================================================

router.post("/:donationId/request", verifyNgo, async (req, res) => {
    let connection;

    try {
        const donationId = Number(req.params.donationId);
        const requestedQuantity = Number(req.body.requestedQuantity);
        const requestMessage = req.body.requestMessage || null;
        const ngoUserId = req.user.user_id;

        if (!Number.isInteger(donationId) || donationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID."
            });
        }

        if (!Number.isFinite(requestedQuantity) || requestedQuantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid requested quantity."
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [donations] = await connection.query(
            `SELECT donation_id, quantity, status
             FROM donations
             WHERE donation_id = ?
               AND status = 'AVAILABLE'
               AND safe_pickup_until > NOW()
             FOR UPDATE`,
            [donationId]
        );

        if (donations.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "This food donation is no longer available."
            });
        }

        const [existingRequests] = await connection.query(
            `SELECT request_id
             FROM donation_requests
             WHERE donation_id = ?
               AND ngo_user_id = ?
               AND request_status = 'PENDING'
             LIMIT 1`,
            [donationId, ngoUserId]
        );

        if (existingRequests.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: "Your request has already been submitted and is waiting for donor approval."
            });
        }

        const [quantityResults] = await connection.query(
            `SELECT COALESCE(SUM(requested_quantity), 0) AS reserved_quantity
             FROM donation_requests
             WHERE donation_id = ?
               AND request_status = 'PENDING'`,
            [donationId]
        );

        const availableQuantity =
            Number(donations[0].quantity) -
            Number(quantityResults[0].reserved_quantity);

        if (requestedQuantity > availableQuantity) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: `Only ${Math.max(0, availableQuantity)} quantity is available.`
            });
        }

        const [result] = await connection.query(
            `INSERT INTO donation_requests (
                donation_id,
                ngo_user_id,
                requested_quantity,
                request_message,
                request_status
             ) VALUES (?, ?, ?, ?, 'PENDING')`,
            [donationId, ngoUserId, requestedQuantity, requestMessage]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Food request submitted successfully. Waiting for donor approval.",
            requestId: result.insertId
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("NGO food request error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "A request already exists. Refresh the donations list and check its status."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit food request."
        });

    } finally {
        if (connection) connection.release();
    }
});

// ======================================================
// GET NGO REQUESTS RECEIVED BY LOGGED-IN DONOR
// ======================================================

router.get("/requests/my", verifyDonor, async (req, res) => {
    try {
        const [requests] = await pool.query(
            `SELECT
                dr.request_id,
                dr.donation_id,
                dr.ngo_user_id,
                dr.requested_quantity,
                dr.request_message,
                dr.request_status,
                dr.created_at,
                dr.reviewed_at,
                d.food_name,
                d.quantity_unit,
                d.quantity AS remaining_quantity,
                u.full_name AS ngo_name,
                u.email AS ngo_email
             FROM donation_requests dr
             JOIN donations d
                ON dr.donation_id = d.donation_id
             JOIN users u
                ON dr.ngo_user_id = u.user_id
             WHERE d.donor_user_id = ?
             ORDER BY dr.created_at DESC`,
            [req.user.user_id]
        );

        return res.json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Donor requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load NGO requests."
        });
    }
});

// ======================================================
// DONOR APPROVES OR REJECTS NGO REQUEST
// ======================================================

router.patch("/requests/:requestId/review", verifyDonor, async (req, res) => {
    let connection;

    try {
        const requestId = Number(req.params.requestId);
        const action = String(req.body.action || "").toUpperCase();
        const donorId = req.user.user_id;

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID."
            });
        }

        if (!["APPROVE", "REJECT"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Choose APPROVE or REJECT."
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.query(
            `SELECT
                dr.request_id,
                dr.donation_id,
                dr.requested_quantity,
                dr.request_status,
                d.donor_user_id,
                d.quantity,
                d.status AS donation_status,
                (d.safe_pickup_until > NOW()) AS deadline_valid
             FROM donation_requests dr
             JOIN donations d
                ON dr.donation_id = d.donation_id
             WHERE dr.request_id = ?
             FOR UPDATE`,
            [requestId]
        );

        if (
            rows.length === 0 ||
            Number(rows[0].donor_user_id) !== Number(donorId)
        ) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Request not found."
            });
        }

        const request = rows[0];

        if (request.request_status !== "PENDING") {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "This request has already been reviewed."
            });
        }

        if (action === "APPROVE") {
            if (
                request.donation_status !== "AVAILABLE" ||
                Number(request.deadline_valid) !== 1
            ) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "This donation is no longer available or its pickup deadline has passed."
                });
            }

            const remainingQuantity =
                Number(request.quantity) - Number(request.requested_quantity);

            if (remainingQuantity < 0) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "Not enough food quantity is available."
                });
            }

            await connection.query(
                `UPDATE donation_requests
                 SET request_status = 'APPROVED',
                     reviewed_at = NOW()
                 WHERE request_id = ?`,
                [requestId]
            );

            await connection.query(
                `UPDATE donations
                 SET quantity = ?,
                     status = ?
                 WHERE donation_id = ?`,
                [
                    remainingQuantity,
                    remainingQuantity > 0 ? "AVAILABLE" : "APPROVED",
                    request.donation_id
                ]
            );

            await connection.query(
                `INSERT INTO pickups (
                    request_id,
                    pickup_status
                ) VALUES (?, 'READY')
                ON DUPLICATE KEY UPDATE
                    request_id = request_id`,
                [requestId]
            );

            await connection.query(
                `UPDATE donation_requests
                 SET request_status = 'REJECTED',
                     reviewed_at = NOW()
                 WHERE donation_id = ?
                   AND request_id != ?
                   AND request_status = 'PENDING'`,
                [request.donation_id, requestId]
            );

        } else {
            await connection.query(
                `UPDATE donation_requests
                 SET request_status = 'REJECTED',
                     reviewed_at = NOW()
                 WHERE request_id = ?`,
                [requestId]
            );
        }

        await connection.commit();

        return res.json({
            success: true,
            message: action === "APPROVE"
                ? "Food request approved successfully."
                : "Food request rejected successfully."
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Request review error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to review the food request."
        });

    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
