// Express types for reference only

const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logMessage = `${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`;

    if (res.statusCode >= 400) {
      console.error(`❌ ${logMessage}`);
    } else {
      console.log(`✅ ${logMessage}`);
    }
  });

  next();
};

const errorHandler = (error, req, res, next) => {
  console.error('Error:', error);

  // Don't leak error details in production
  const message = process.env.NODE_ENV === 'development' ? error.message : 'Internal server error';

  res.status(500).json({
    error: 'Internal server error',
    message,
    timestamp: new Date().toISOString(),
    path: req.originalUrl
  });
};

module.exports = { requestLogger, errorHandler };