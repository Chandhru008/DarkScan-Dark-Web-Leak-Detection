// services/detectionService.js — Core threat matching logic
const path       = require('path');
const { execFile } = require('child_process');
const mockData   = require(path.join(__dirname, '../data/mock_leaks.json'));
const Credential = require('../db/models/Credential');

const isMatch = (storedQuery, inputQuery, queryType) => {
  const stored = storedQuery.toLowerCase();
  const input  = inputQuery.toLowerCase();
  if (queryType === 'email')  return stored === input;
  if (queryType === 'domain') return stored === input || stored.endsWith(`.${input}`);
  return false;
};

function searchCSV(query, type) {
  return new Promise((resolve) => {
    const scriptPath = path.join(__dirname, '../scripts/search_csv.py');
    execFile(
      'python',
      [scriptPath, query, type],
      { cwd: path.join(__dirname, '..') },
      (err, stdout) => {
        if (err) {
          console.error('[CSV] search error:', err.message);
          return resolve([]);
        }
        try   { resolve(JSON.parse(stdout)); }
        catch { resolve([]); }
      }
    );
  });
}

/**
 * Search the MongoDB credentials collection for matching records.
 */
async function searchCredentials(query, queryType) {
  try {
    const input = query.toLowerCase();
    let filter = {};

    if (queryType === 'domain') {
      // Match domain field (exact or with www. prefix)
      const domainClean = input.replace(/^www\./, '');
      filter = {
        $or: [
          { domain: { $regex: domainClean, $options: 'i' } },
        ],
      };
    } else if (queryType === 'email') {
      // Match username field (email addresses stored as usernames)
      filter = { username: { $regex: `^${input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } };
    }

    const results = await Credential.find(filter).limit(100).lean();

    return results.map(cred => ({
      content:    `${cred.protocol || 'https'}://${cred.domain} — username: ${cred.username}, password: ${cred.password}`,
      source:     'credentials_db',
      risk_level: 'critical',
      credential_info: {
        domain:   cred.domain,
        username: cred.username,
        password: cred.password,
        protocol: cred.protocol || 'https',
      },
    }));
  } catch (err) {
    console.error('[Credentials DB] search error:', err.message);
    return [];
  }
}

const runDetection = async (inputQuery, queryType) => {
  await new Promise((resolve) => setTimeout(resolve, 120));

  // 1. Mock dataset results
  const mockMatches = mockData
    .filter(entry =>
      entry.query_type === queryType &&
      isMatch(entry.query, inputQuery, queryType)
    )
    .map(({ content, source, risk_level }) => ({ content, source, risk_level }));

  // 2. CSV dataset results (real breach data)
  const csvMatches = await searchCSV(inputQuery, queryType);
  const csvFormatted = csvMatches.map(r => ({
    content:    r.content,
    source:     r.source,
    risk_level: r.risk_level,
  }));

  // 3. MongoDB credentials collection (real credential data)
  const credMatches = await searchCredentials(inputQuery, queryType);

  // 4. Merge and return
  return [...mockMatches, ...csvFormatted, ...credMatches];
};

module.exports = { runDetection };