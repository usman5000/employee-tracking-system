const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: String,
        required: true
    },
    clockIn: Date,
    clockOut: Date,
    breakTime: {
        type: Number,
        default: 0
    },
    totalHours: {
        type: Number,
        default: 0
    },
    workFromHome: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Attendance', attendanceSchema);