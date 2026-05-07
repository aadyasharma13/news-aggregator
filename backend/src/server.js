require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { startFetchJob } = require('./jobs/fetchJob');
const logger = require('./config/logger');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  startFetchJob();

  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  logger.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});
