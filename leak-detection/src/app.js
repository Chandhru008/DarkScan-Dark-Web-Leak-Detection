// src/app.js — Express application factory
const express    = require('express');
const { v4: uuidv4 } = require('uuid');
const scanRoutes = require('../routes/scanRoutes');
const { getHealth } = require('../controllers/healthController');
const { getHistory } = require('../controllers/scanController');
const Scan           = require('../db/models/Scan');
const Leak           = require('../db/models/Leak');
const logger         = require('../utils/logger');

const app = express();
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:3000' }));

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(express.json());

app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`, { ip: req.ip });
  next();
});

// ── Routes ─────────────────────────────────────────────────────────────────
app.get('/health', getHealth);
app.get('/history', getHistory);  
app.use('/scan',    scanRoutes);
app.use('/results', scanRoutes);

// ── Stats — total credentials in DB ────────────────────────────────────
app.get('/stats', async (req, res) => {
  try {
    const Credential = require('../db/models/Credential');
    const totalCredentials = await Credential.countDocuments();
    
    // Count unique domains
    const uniqueDomains = await Credential.distinct('domain');
    
    // Count unique emails (usernames that contain @)
    const emailAgg = await Credential.aggregate([
      { $match: { username: { $regex: '@', $options: 'i' } } },
      { $group: { _id: '$username' } },
      { $count: 'total' },
    ]);
    const uniqueEmails = emailAgg[0]?.total || 0;

    // Get risk breakdown from leaks table
    const Leak = require('../db/models/Leak');
    const leaksByRisk = await Leak.aggregate([
      { $group: { _id: { $toLower: '$risk_level' }, count: { $sum: 1 } } }
    ]);
    
    const riskMap = {};
    leaksByRisk.forEach(r => { riskMap[r._id] = r.count; });

    res.json({
      success: true,
      totalCredentials,
      uniqueDomains: uniqueDomains.length,
      uniqueEmails,
      riskBreakdown: {
        critical: riskMap['critical'] || 0,
        high:     riskMap['high'] || 0,
        medium:   riskMap['medium'] || 0,
        low:      riskMap['low'] || 0,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/ingest', async (req, res) => {
  try {
    const { source, content, classification } = req.body;
    if (!content) return res.status(400).json({ error: 'content required' });

    const scan = await Scan.create({
      query:       source || 'pipeline',
      query_type:  'domain',
      leaks_found: classification?.types?.length > 0 ? 1 : 0,
      status:      'completed',
    });

    await Leak.create({
      scan_id:    scan._id,
      source,
      content,
      risk_level: classification?.severity || 'LOW',
      findings:   classification,
    });

    res.status(202).json({ success: true, scan_id: scan._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── 404 ────────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found.' });
});

// ── Error middleware ───────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  logger.error('Unhandled error', { message: err.message, stack: err.stack });
  const status  = err.status || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'An unexpected error occurred.'
    : err.message;
  res.status(status).json({ success: false, error: message });
});

module.exports = app;  // ← exports at the very end, after all routes