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

app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin/properties', require('./routes/adminProperties'));
app.use('/api/properties', require('./routes/properties'));
app.use('/api/enquiries', require('./routes/enquiries'));
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});
app.use('/admin', express.static(path.join(__dirname, '..', 'admin-site')));
app.use('/images', express.static(path.join(__dirname, '..', 'public-site', 'images'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, '..', 'public-site')));

// Catches errors so the server never crashes or leaks details
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Living Space server running on port ${PORT}`);
  });
});