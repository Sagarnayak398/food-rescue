
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

const router = express.Router();

// REGISTER DONOR OR NGO
router.post("/register", async (req, res) => {
    try {
        const { fullName, email, phone, role, password } = req.body;

        if (!fullName || !email || !phone || !role || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        if (!["donor", "ngo"].includes(String(role).toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: "Only Donor and NGO registration is allowed."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existingUsers] = await pool.execute(
            "SELECT user_id FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const dbRole = role.toLowerCase() === "donor" ? "DONOR" : "NGO";
        const accountStatus = dbRole === "DONOR" ? "ACTIVE" : "PENDING";

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            const [result] = await connection.execute(
                `INSERT INTO users
                (full_name, email, phone, password_hash, role, account_status)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    fullName.trim(),
                    normalizedEmail,
                    phone.trim(),
                    passwordHash,
                    dbRole,
                    accountStatus
                ]
            );

            const userId = result.insertId;

            await connection.execute(
                "INSERT INTO user_profiles (user_id) VALUES (?)",
                [userId]
            );

            if (dbRole === "NGO") {
                await connection.execute(
                    "INSERT INTO ngo_verifications (ngo_user_id) VALUES (?)",
                    [userId]
                );
            }

            await connection.commit();

            return res.status(201).json({
                success: true,
                message: dbRole === "NGO"
                    ? "NGO account created. Your account is pending admin approval."
                    : "Donor account created successfully. You can now log in."
            });

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Registration error:", error.message);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
});


// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await pool.execute(
            `SELECT user_id, full_name, email, password_hash,
                    role, account_status
             FROM users
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (user.account_status === "SUSPENDED" ||
            user.account_status === "REJECTED") {
            return res.status(403).json({
                success: false,
                message: "Your account is not permitted to log in."
            });
        }

        const token = jwt.sign(
            {
                userId: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        await pool.execute(
            "UPDATE users SET last_login_at = NOW() WHERE user_id = ?",
            [user.user_id]
        );

        return res.json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                userId: user.user_id,
                fullName: user.full_name,
                email: user.email,
                role: user.role,
                accountStatus: user.account_status
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});

module.exports = router;
