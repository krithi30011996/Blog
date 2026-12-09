const multer = require('multer');

/**
 * Handles 404 for unmatched API routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error handler for Multer, validation, and MySQL errors.
 */
function errorHandler(err, _req, res, _next) {
  // Multer-specific errors (file size, unexpected field, etc.)
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Image file size exceeds the 5 MB limit.',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload error.',
    });
  }

  // MySQL connection or schema errors
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(503).json({
      success: false,
      message: 'Database connection failed. Please verify MySQL is running and credentials are correct.',
    });
  }

  if (err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({
      success: false,
      message: 'Database or table not initialized. Please import database/schema.sql.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? 'An unexpected server error occurred.'
      : err.message || 'Request failed.';

  if (statusCode === 500) {
    console.error('Server Error:', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
