const User = require('../models/User');
const bcrypt = require('bcryptjs');

// =======================
// GET PROFILE
// =======================
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ user });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =======================
// UPDATE PROFILE (companyName, email)
// =======================
exports.updateProfile = async (req, res) => {
    try {
        const { companyName, email } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (email && email !== user.email) {
            const existing = await User.findOne({ email });
            if (existing) {
                return res.status(400).json({ message: "Email already in use" });
            }
            user.email = email;
        }

        if (companyName) user.companyName = companyName;

        await user.save();

        res.json({
            message: "Profile updated successfully",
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
// CHANGE PASSWORD
// =======================
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Missing fields" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "New password must be at least 6 characters" });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Current password is incorrect" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({ message: "Password updated successfully" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// =======================================================
// 🔐 ADMIN ONLY — TEAM MANAGEMENT
// =======================================================

// =======================
// GET ALL USERS
// =======================
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ users });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// =======================
// INVITE / CREATE USER
// =======================
exports.inviteUser = async (req, res) => {
    try {
        const { companyName, email, password, role } = req.body;

        if (!companyName || !email || !password) {
            return res.status(400).json({ message: "Missing fields" });
        }

        if (!['admin', 'manager'].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            companyName,
            email,
            password: hashedPassword,
            role: role || 'manager'
        });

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
// UPDATE USER ROLE
// =======================
exports.updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const { id } = req.params;

        if (!['admin', 'manager'].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        // Prevent admin from demoting themselves (avoid lockout)
        if (id === req.user.id && role !== 'admin') {
            return res.status(400).json({ message: "You cannot change your own role" });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.role = role;
        await user.save();

        res.json({
            message: "Role updated successfully",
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

// =======================
// DELETE USER
// =======================
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent admin from deleting themselves
        if (id === req.user.id) {
            return res.status(400).json({ message: "You cannot delete your own account" });
        }

        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User deleted successfully" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};