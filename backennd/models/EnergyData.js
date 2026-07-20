const mongoose = require('mongoose');

const energySchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true
    },

    consumption: {
        type: Number,
        required: true
    },

    voltage: {
        type: Number,
        required: true
    },

    current: {
        type: Number,
        default: 0
    },

    temperature: {
        type: Number,
        default: 0
    },

    cost: {
        type: Number,
        required: true
    },

    // 🔥 IMPORTANT SaaS multi-tenant
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // ⚡ AJOUTS PFE (très important)
    energyEfficiency: {
        type: Number,
        default: 0
    },

    anomalyScore: {
        type: Number,
        default: 0
    },
    aiAnomaly : { type: Boolean, default: false },
aiScore   : { type: Number,  default: 0 },

    status: {
        type: String,
        enum: ['normal', 'warning', 'critical'],
        default: 'normal'
    }

}, { timestamps: true });

module.exports = mongoose.model('EnergyData', energySchema);