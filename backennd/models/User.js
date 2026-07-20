const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },
    resetToken   : { type: String  },
resetExpires : { type: Date    },

    role: {
        type: String,
        enum: ['admin', 'manager'],
        default: 'manager'
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);