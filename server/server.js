require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Living Space API is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected'
  });
});

app.use('/admin', express.static(path.join(__dirname, '..', 'admin-site')));

app.use(express.static(path.join(__dirname, '..', 'public-site')));

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Living Space server running on port ${PORT}`);
  });
});