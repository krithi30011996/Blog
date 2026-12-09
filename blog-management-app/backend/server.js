require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const { pool, testConnection } = require('./config/db');
const { hashPassword } = require('./utils/auth');
const blogRoutes = require('./routes/blogRoutes');
const authRoutes = require('./routes/authRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// CORS configuration
app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    res.status(200).json({
      success: true,
      message: 'API and MySQL database are healthy.',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      message: 'API is running, but MySQL connection failed.',
      error: err.message,
    });
  }
});

// REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/blogs', blogRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

async function ensureDefaultAdmin() {
  try {
    const [[{ count }]] = await pool.execute('SELECT COUNT(*) AS count FROM users');
    if (count === 0) {
      const passwordHash = hashPassword('admin1234');
      await pool.execute(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
        ['Editorial Admin', 'admin@editorial.local', passwordHash]
      );
      console.log('Default admin ready: admin@editorial.local / admin1234');
    }
  } catch {
    // Ignore if users table hasn't been migrated yet
  }
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  testConnection()
    .then(async () => {
      console.log('Connected to MySQL database successfully.');
      await ensureDefaultAdmin();
    })
    .catch((err) => {
      console.warn(
        'Warning: Could not connect to MySQL on startup:',
        err.message
      );
    });
});
