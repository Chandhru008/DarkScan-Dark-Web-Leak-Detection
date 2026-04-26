// controllers/healthController.js
const mongoose = require('mongoose');

const getHealth = async (req, res) => {
  const health = {
    status:    'ok',
    timestamp: new Date().toISOString(),
    uptime_s:  Math.floor(process.uptime()),
    db:        'unknown',
  };
  try {
    // readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    const state = mongoose.connection.readyState;
    if (state === 1) {
      health.db = 'connected';
      return res.status(200).json(health);
    }
    throw new Error(`MongoDB readyState: ${state}`);
  } catch {
    health.status = 'degraded';
    health.db     = 'unreachable';
    return res.status(503).json(health);
  }
};

module.exports = { getHealth };
