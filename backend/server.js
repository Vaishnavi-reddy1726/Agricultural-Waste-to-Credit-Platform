const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/farmers', require('./src/routes/farmers'));
app.use('/api/fpo', require('./src/routes/fpo'));
app.use('/api/waste', require('./src/routes/waste'));
app.use('/api/tokens', require('./src/routes/tokens'));
app.use('/api/loans', require('./src/routes/loans'));
app.use('/api/marketplace', require('./src/routes/marketplace'));
app.use('/api/admin', require('./src/routes/admin'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'KisanKredit API is running' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

