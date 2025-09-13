const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Activity = require('../models/Activity');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, department, position } = req.body;
        
        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        // Create new user
        const user = new User({
            name,
            email,
            password,
            department,
            position
        });
        
        await user.save();
        
        // Log activity
        await new Activity({
            userId: user._id,
            action: 'Account Created',
            description: 'New employee account registered'
        }).save();
        
        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;
        
        // Find user
        const user = await User.findOne({ email, role });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        // Generate token
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );
        
        // Update last activity
        user.lastActivity = new Date();
        await user.save();
        
        // Log activity
        await new Activity({
            userId: user._id,
            action: 'Login',
            description: 'User logged in'
        }).save();
        
        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
                position: user.position
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;