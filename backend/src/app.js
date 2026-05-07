const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// --- Security middleware stack (order matters) ---
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(mongoSanitize());
app.use(compression());
app.use(morgan('dev'));
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));

// Rate limiters
const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 10,
  message: { message: 'Too many auth requests, try again later' },
});

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  message: { message: 'Too many requests, try again later' },
});

app.use('/api/auth', authLimiter);
app.use(globalLimiter);

// --- Health check ---
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// --- Routes ---
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/articles', require('./routes/articles.routes'));
app.use('/api/sources', require('./routes/sources.routes'));
app.use('/api/bookmarks', require('./routes/bookmarks.routes'));

// --- 404 handler ---
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// --- Centralized error handler ---
app.use(errorHandler);

module.exports = app;
