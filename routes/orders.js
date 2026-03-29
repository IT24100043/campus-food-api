const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

// HELPER: This function calculates the total price 
async function calculateTotalPrice(items) {
    let total = 0;
    for (const item of items) {
        const menuData = await MenuItem.findById(item.menuItem);
        if (!menuData) throw new Error(`Item ${item.menuItem} not found`);
        total += menuData.price * item.quantity;
    }
    return total;
}

// 1. POST /orders - Place a new order
router.post('/', async (req, res) => {
    try {
        const { student, items } = req.body;
        
        // Auto-calculate the total price [cite: 383]
        const totalPrice = await calculateTotalPrice(items);

        const order = new Order({
            student,
            items,
            totalPrice
        });

        const savedOrder = await order.save();
        
        // "Populate" shows the actual Name/Email instead of just ID 
        const populatedOrder = await savedOrder.populate('student items.menuItem');
        
        res.status(201).json(populatedOrder);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 2. GET /orders - List all orders with pagination 
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1; 
        const limit = parseInt(req.query.limit) || 5; 
        const skip = (page - 1) * limit; 

        const orders = await Order.find()
            .populate('student items.menuItem')
            .sort({ createdAt: -1 }) 
            .skip(skip)
            .limit(limit);

        const totalOrders = await Order.countDocuments();

        res.json({
            page,
            limit,
            totalOrders,
            totalPages: Math.ceil(totalOrders / limit),
            orders
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /orders/:id/status - Update order status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const allowedStatuses = ['PLACED', 'PREPARING', 'DELIVERED', 'CANCELLED'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true } 
        ).populate('student items.menuItem'); 

        if (!updatedOrder) {
            return res.status(404).json({ error: 'Order not found' }); 
        }

        res.json(updatedOrder);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;