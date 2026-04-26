// db/scanRepository.js — Data access using Mongoose models
const Scan = require('./models/Scan');
const Leak = require('./models/Leak');

const RISK_ORDER = { critical: 1, high: 2, medium: 3, low: 4 };

const createScan = async (userId, scanQuery, queryType) => {
  const scan = await Scan.create({
    user_id:    userId || null,
    query:      scanQuery,
    query_type: queryType,
    status:     'pending',
  });
  const obj = scan.toObject({ virtuals: true });
  obj.id = obj._id;  // ensure id is always set
  return obj;
};

const updateScanStatus = async (scanId, status) => {
  await Scan.findByIdAndUpdate(scanId, { status });
};

const insertLeaks = async (scanId, leakItems) => {
  if (!leakItems || leakItems.length === 0) return [];
  const rows = leakItems.map(item => ({
    scan_id:    scanId,
    content:    item.content,
    source:     item.source,
    risk_level: item.risk_level,
  }));
  const inserted = await Leak.insertMany(rows);
  return inserted.map(doc => doc.toObject());
};

const getScanById = async (scanId) => {
  const scan = await Scan.findById(scanId).lean();
  return scan || null;
};

const getLeaksByScanId = async (scanId) => {
  const leaks = await Leak.find({ scan_id: scanId }).lean();
  return leaks.sort((a, b) =>
    (RISK_ORDER[a.risk_level?.toLowerCase()] || 9) - (RISK_ORDER[b.risk_level?.toLowerCase()] || 9)
  );
};

module.exports = { createScan, updateScanStatus, insertLeaks, getScanById, getLeaksByScanId };
