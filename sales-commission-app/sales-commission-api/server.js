// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const settingsRoutes = require('./routes/settings');
const ordersRoutes = require('./routes/orders');

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: false }));
app.use(express.json());

app.get('/health', (_, res) => res.send('OK'));

app.use('/auth', authRoutes);
app.use('/settings', settingsRoutes);
app.use('/orders', ordersRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
