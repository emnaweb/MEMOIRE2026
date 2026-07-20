const mongoose = require('mongoose');
const Energy = require('../models/EnergyData');

// CREATE DATA (IoT)
exports.addEnergyData = async (req, res) => {
    try {
        const data = await Energy.create({
            ...req.body,
            userId: req.user.id
        });

        res.json(data);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET ALL DATA
exports.getEnergyData = async (req, res) => {
    try {
        const data = await Energy.find({ userId: req.user.id }).sort({ createdAt: 1 });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET DEVICES (latest reading per deviceId)
exports.getDevices = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const data = await Energy.aggregate([
            { $match: { userId } },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: "$deviceId",
                    deviceId: { $first: "$deviceId" },
                    consumption: { $first: "$consumption" },
                    voltage: { $first: "$voltage" },
                    current: { $first: "$current" },
                    temperature: { $first: "$temperature" },
                    cost: { $first: "$cost" },
                    status: { $first: "$status" },
                    lastSeen: { $first: "$createdAt" },
                    recordCount: { $sum: 1 }
                }
            },
            { $sort: { deviceId: 1 } }
        ]);

        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE DATA (single record)
exports.deleteEnergyData = async (req, res) => {
    try {
        await Energy.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE ALL RECORDS FOR A DEVICE
exports.deleteDevice = async (req, res) => {
    try {
        const { deviceId } = req.params;

        const result = await Energy.deleteMany({
            userId: req.user.id,
            deviceId
        });

        res.json({
            message: "Device removed successfully",
            deletedCount: result.deletedCount
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};