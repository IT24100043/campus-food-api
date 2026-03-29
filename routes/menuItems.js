const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');

// 1. POST /menu-items - Create a new food item
router.post('/', async (req, res) => {
    try {
        const newItem = new MenuItem(req.body);
        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (err) {
        console.error('Error creating menu item:', err.message);
        res.status(400).json({ error: err.message });
    }
});

// 2. GET /menu-items - List all items (sorted by newest first)
router.get('/', async (req, res) => {
    try {
        const items = await MenuItem.find().sort({ createdAt: -1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// 3. GET /menu-items/search - Search by name or category
router.get('/search', async (req, res) => {
    try {
        const { name, category } = req.query;
        let filter = {};

        if (name) {
            filter.name = { $regex: name, $options: 'i' }; 
        }
        if (category) {
            filter.category = category;
        }

        const results = await MenuItem.find(filter).sort({ name: 1 });
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: 'Search failed' });
    }
});

module.exports = router;