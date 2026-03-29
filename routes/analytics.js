const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const mongoose = require('mongoose');

// 1. GET /analytics/total-spent/:studentId
router.get('/total-spent/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;

        const stats = await Order.aggregate([
            { $match: { student: new mongoose.Types.ObjectId(studentId) } },
            { $group: { _id: '$student', totalSpent: { $sum: '$totalPrice' } } }
        ]);

        const result = stats.length > 0 ? stats[0] : { studentId, totalSpent: 0 };
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET /analytics/top-menu-items
router.get('/top-menu-items', async (req, res) => {
    try {
        const stats = await Order.aggregate([
            { $unwind: '$items' }, 
            { $group: { 
                _id: '$items.menuItem', 
                totalQuantity: { $sum: '$items.quantity' } 
            }}, 
            { $sort: { totalQuantity: -1 } }, 
            { $limit: 5 } 
        ]);

        await Order.populate(stats, { path: '_id', model: 'MenuItem', select: 'name price' });

        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. GET /analytics/daily-orders
router.get('/daily-orders', async (req, res) => {
    try {
        const stats = await Order.aggregate([
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
                    orderCount: { $sum: 1 } 
                }
            },
            { $sort: { _id: 1 } } 
        ]);
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;