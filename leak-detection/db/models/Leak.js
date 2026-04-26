// db/models/Leak.js — Mongoose schema for leaks
const mongoose = require('mongoose');

const leakSchema = new mongoose.Schema(
  {
    scan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scan',
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      required: true,
    },
    risk_level: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high', 'critical', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    },
    findings: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

leakSchema.index({ scan_id: 1 });
leakSchema.index({ risk_level: 1 });

module.exports = mongoose.model('Leak', leakSchema);
