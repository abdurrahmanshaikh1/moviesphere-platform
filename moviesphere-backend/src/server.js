require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;
const ENV  = process.env.NODE_ENV || 'development';

// ─── Uncaught exception guard ─────────────────────────────────────────────────
// Catches synchronous programming errors that escaped every try/catch.
process.on('uncaughtException', (err) => {
  logger.error(`UNCAUGHT EXCEPTION — shutting down: ${err.message}`, { stack: err.stack });
  process.exit(1);
});

// ─── Boot sequence ────────────────────────────────────────────────────────────
const start = async () => {
  // Connect to MongoDB (non-blocking in development)
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`🎬  MovieSphere API running on port ${PORT}  [${ENV}]`);
    logger.info(`    Health: http://localhost:${PORT}/api/health`);
  });

  // ─── Unhandled promise rejection guard ───────────────────────────────────────
  // Catches async errors that weren't caught (e.g. missing asyncHandler wrapper).
  process.on('unhandledRejection', (err) => {
    logger.error(`UNHANDLED REJECTION — ${err.message}`, { stack: err.stack });
    // Graceful shutdown: finish in-flight requests then exit
    server.close(() => {
      logger.info('Server closed after unhandled rejection');
      process.exit(1);
    });
  });

  // ─── Graceful shutdown on SIGTERM / SIGINT ────────────────────────────────────
  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully…`);
    server.close(async () => {
      const mongoose = require('mongoose');
      await mongoose.connection.close();
      logger.info('MongoDB connection closed');
      process.exit(0);
    });

    // Force exit after 10 s if graceful shutdown hangs
    setTimeout(() => {
      logger.error('Graceful shutdown timed out — forcing exit');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
};

start();
