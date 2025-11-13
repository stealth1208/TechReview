const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');
const { requestLogger, errorHandler } = require('./middleware/logging.js');

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const prisma = new PrismaClient();

// Request logging
app.use(requestLogger);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        redis: 'connected' // TODO: Add actual Redis check
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed'
    });
  }
});

// API routes
const authRouter = require('./routes/auth.js');
const userRouter = require('./routes/users.js');
const categoryRouter = require('./categories/categoryRoutes.js');
const questionRouter = require('./questions/questionRoutes.js');
const assessmentRouter = require('./assessments/assessmentRoutes.js');
const adminRouter = require('./routes/adminRoutes.js');

app.get('/api', (req, res) => {
  res.json({
    message: 'SeniorReviews API v1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      auth: '/api/auth/*',
      assessments: '/api/assessments/*',
      categories: '/api/categories/*',
      questions: '/api/questions/*',
      admin: '/api/admin/*',
      users: '/api/users/*'
    }
  });
});

// Mount auth routes
app.use('/api/auth', authRouter);

// Mount user routes
app.use('/api/users', userRouter);

// Mount category routes
app.use('/api/categories', categoryRouter);

// Mount question routes
app.use('/api/questions', questionRouter);

// Mount assessment routes
app.use('/api/assessments', assessmentRouter);

// Mount admin routes
app.use('/api/admin', adminRouter);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📊 Health check: http://localhost:${port}/health`);
  console.log(`🔗 API endpoints: http://localhost:${port}/api`);
});

module.exports = app;