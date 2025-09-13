const express = require('express');
const Attendance = require('../models/Attendance');
const Activity = require('../models/Activity');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Clock In
router.post('/clock-in', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const userId = req.user._id;
        
        // Check if already clocked in today
        let attendance = await Attendance.findOne({ userId, date: today });
        
        if (!attendance) {
            attendance = new Attendance({
                userId,
                date: today,
                clockIn: new Date(),
                workFromHome: req.user.workFromHome
            });
        } else if (!attendance.clockIn) {
            attendance.clockIn = new Date();
        } else {
            return res.status(400).json({ message: 'Already clocked in today' });
        }
        
        await attendance.save();
        
        // Update user status
        req.user.status = 'online';
        await req.user.save();
        
        // Log activity
        await new Activity({
            userId,
            action: 'Clock In',
            description: 'Started work day'
        }).save();
        
        // Emit real-time update
        req.app.get('socketio').emit('employee-status-change', {
            userId,
            status: 'online'
        });
        
        res.json({ message: 'Clocked in successfully', attendance });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Clock Out
router.post('/clock-out', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const userId = req.user._id;
        
        const attendance = await Attendance.findOne({ userId, date: today });
        
        if (!attendance || !attendance.clockIn) {
            return res.status(400).json({ message: 'Not clocked in today' });
        }
        
        if (attendance.clockOut) {
            return res.status(400).json({ message: 'Already clocked out today' });
        }
        
        attendance.clockOut = new Date();
        
        // Calculate total hours
        const hours = (attendance.clockOut - attendance.clockIn) / (1000 * 60 * 60);
        attendance.totalHours = Math.round(hours * 100) / 100;
        
        await attendance.save();
        
        // Update user status
        req.user.status = 'offline';
        await req.user.save();
        
        // Log activity
        await new Activity({
            userId,
            action: 'Clock Out',
            description: `Worked ${attendance.totalHours} hours`
        }).save();
        
        // Emit real-time update
        req.app.get('socketio').emit('employee-status-change', {
            userId,
            status: 'offline'
        });
        
        res.json({ message: 'Clocked out successfully', attendance });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get attendance records
router.get('/', auth, async (req, res) => {
    try {
        const { date, userId } = req.query;
        let query = {};
        
        if (req.user.role === 'employee') {
            query.userId = req.user._id;
        } else if (userId) {
            query.userId = userId;
        }
        
        if (date) {
            query.date = date;
        }
        
        const attendance = await Attendance.find(query)
            .populate('userId', 'name email department position')
            .sort({ date: -1 });
            
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;