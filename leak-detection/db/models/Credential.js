// db/models/Credential.js — Mongoose model for the existing credentials collection
const mongoose = require('mongoose');

const credentialSchema = new mongoose.Schema(
  {
    protocol: String,
    domain:   String,
    username: String,
    password: String,
  },
  {
    collection: 'credentials',  // use the existing collection name
    strict: false,              // allow any fields that exist in the collection
  }
);

credentialSchema.index({ domain: 1 });
credentialSchema.index({ username: 1 });

module.exports = mongoose.model('Credential', credentialSchema);
