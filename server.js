
require('dotenv').config(); 
const express = require('express'); 
const mongoose = require('mongoose'); 
const cors = require('cors'); 

// Import route modules (We will code these later)
const studentRoutes = require('./routes/students');
const menuItemRoutes = require('./routes/menuItems'); 
const orderRoutes = require('./routes/orders'); 
const analyticsRoutes = require('./routes/analytics'); 

const app = express(); 
const PORT = process.env.PORT || 3000; 

// Middleware
app.use(cors()); 
app.use(express.json()); 

// Root 
app.get('/', (req, res) => {
    res.json({ message: "Campus Food Ordering API is running!" }); 
});

// Attach routes to specific paths
app.use('/students', studentRoutes); 
app.use('/menu-items', menuItemRoutes); 
app.use('/orders', orderRoutes); 
app.use('/analytics', analyticsRoutes); 

// DB connection
mongoose.connect(process.env.MONGODB_URI) 
    .then(() => {
        console.log('Connected to MongoDB'); 
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`); 
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err.message); 
    });