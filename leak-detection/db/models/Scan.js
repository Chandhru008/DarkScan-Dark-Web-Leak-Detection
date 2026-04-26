// db/models/Scan.js — Mongoose schema for scans
const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    query: {
      type: String,
      required: true,
    },
    query_type: {
      type: String,
      required: true,
      enum: ['email', 'domain'],
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    leaks_found: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

scanSchema.index({ user_id: 1 });
scanSchema.index({ query: 1 });

module.exports = mongoose.model('Scan', scanSchema);
