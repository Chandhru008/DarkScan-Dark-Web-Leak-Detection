// scripts/seed_mongo.js — Seed MongoDB with mock leak data
require('dotenv').config();
const mongoose = require('mongoose');
const Scan     = require('../db/models/Scan');
const Leak     = require('../db/models/Leak');
const mockData = require('../data/mock_leaks.json');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/darkweb_leaks';

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected.');

  // Clear existing data
  await Scan.deleteMany({});
  await Leak.deleteMany({});
  console.log('Cleared existing scans and leaks.');

  // Group mock data by query to create one scan per unique query
  const groupedByQuery = {};
  for (const entry of mockData) {
    const key = `${entry.query}::${entry.query_type}`;
    if (!groupedByQuery[key]) {
      groupedByQuery[key] = { query: entry.query, query_type: entry.query_type, leaks: [] };
    }
    groupedByQuery[key].leaks.push(entry);
  }

  let totalScans = 0;
  let totalLeaks = 0;

  for (const group of Object.values(groupedByQuery)) {
    const scan = await Scan.create({
      query:      group.query,
      query_type: group.query_type,
      status:     'completed',
      leaks_found: group.leaks.length,
    });

    const leakDocs = group.leaks.map(leak => ({
      scan_id:    scan._id,
      content:    leak.content,
      source:     leak.source,
      risk_level: leak.risk_level,
    }));

    await Leak.insertMany(leakDocs);
    totalScans++;
    totalLeaks += leakDocs.length;
  }

  console.log(`Seeded ${totalScans} scans and ${totalLeaks} leaks.`);
  await mongoose.connection.close();
  console.log('Done.');
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
