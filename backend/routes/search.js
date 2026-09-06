// backend/routes/search.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { buildPropertyQuery } = require('../services/propertyQuery');
const { extractFilters, validateFilters } = require('../services/naturalSearch');

// POST /api/search/natural   body: { query: string }
router.post('/natural', async (req, res) => {
  const { query } = req.body || {};

  // Basic input guard.
  if (typeof query !== 'string' || query.trim() === '') {
    return res.status(400).json({ message: 'A non-empty "query" string is required.' });
  }

  // 1) Ask Claude to extract structured filters from the free text.
  let extracted;
  try {
    extracted = await extractFilters(query.trim());
  } catch (err) {
    if (err instanceof SyntaxError) {
      // Model returned something that isn't JSON -> unextractable, NOT a 500.
      return res.status(200).json({
        results: [],
        total: 0,
        interpretedFilters: {},
        message:
          'I couldn’t understand that search. Try something like "3 bedroom house in Portland under $500k".',
      });
    }
    // Anthropic API failure: rate limit / invalid key / timeout / network.
    console.error('Anthropic API error:', err.status, err.message);
    return res.status(503).json({
      message: 'The search service is temporarily unavailable. Please try again in a moment.',
    });
  }

  // 2) Validate the AI output BEFORE it can touch SQL.
  const filters = validateFilters(extracted);

  // 3) Nothing usable extracted -> helpful message, not an empty grid and not a
  //    giant unfiltered query.
  if (Object.keys(filters).length === 0) {
    return res.status(200).json({
      results: [],
      total: 0,
      interpretedFilters: {},
      message:
        'I couldn’t pull any filters from that. Try naming a city, price, or number of beds — e.g. "2 bed condo in 97201 under $400k".',
    });
  }

  // 4) Reuse the SAME query builder as GET /api/properties.
  try {
    const { whereClause, values } = buildPropertyQuery(filters);
    const limit = 24;

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM rets_property ${whereClause}`,
      values
    );
    const [data] = await pool.query(
      `SELECT * FROM rets_property ${whereClause} LIMIT ?`,
      [...values, limit]
    );

    return res.status(200).json({
      results: data,
      total: countRows[0].total,
      interpretedFilters: filters,
    });
  } catch (err) {
    console.error('DB error in natural search:', err.message);
    return res.status(500).json({ message: 'Failed to run the search query.' });
  }
});

module.exports = router;
