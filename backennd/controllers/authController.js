const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// =======================
// REGISTER
// =======================
exports.register = async (req, res) => {
    try {
        const { companyName, email, password } = req.body;

        // check fields
        if (!companyName || !email || !password) {
            return res.status(400).json({ message: "Missing fields" });
        }

        // check existing user
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // create user
        const user = await User.create({
            companyName,
            email,
            password: hashedPassword
        });

        // response SAFE (no password)
        res.status(201).json({
            message: "User created successfully",
            user: {
                _id: user._id,
                companyName: user.companyName,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// =======================
// LOGIN
// =======================
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // 🔥 FIX ICI
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
                companyName: user.companyName
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            token,
            user: {
                _id: user._id,
                companyName: user.companyName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};