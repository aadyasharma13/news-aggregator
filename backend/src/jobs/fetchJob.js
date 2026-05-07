const cron = require('node-cron');
const { fetchAll } = require('../services/fetchAll.service');
const logger = require('../config/logger');

/**
 * Schedule RSS/NewsAPI fetch every 30 minutes.
 * Also runs once on startup after a 5-second delay to populate initial data.
 */
const startFetchJob = () => {
  // Cron: every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    try {
      await fetchAll();
    } catch (err) {
      logger.error(`Cron fetch job error: ${err.message}`);
    }
  });

  // Initial fetch after 5s delay (let DB connection stabilize)
  setTimeout(async () => {
    try {
      await fetchAll();
    } catch (err) {
      logger.error(`Initial fetch error: ${err.message}`);
    }
  }, 5000);

  logger.info('Fetch cron job scheduled (every 30 minutes)');
};

module.exports = { startFetchJob };
