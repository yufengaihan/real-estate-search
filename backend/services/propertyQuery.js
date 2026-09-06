// backend/services/propertyQuery.js
//
// Single source of truth for turning a *validated* filters object into a
// parameterized SQL WHERE clause against rets_property. Both
// GET /api/properties and POST /api/search/natural use this, so the
// natural-language search runs through the exact same query logic.
//
// IMPORTANT: the keys below are the app's friendly names; the SQL uses the
// ACTUAL rets_property column names (RETS naming, NOT RESO). Using the wrong
// column name silently returns wrong or unsorted/empty results.
//
//   city       -> L_City
//   zipcode    -> L_Zip
//   price       -> L_SystemPrice
//   beds       -> L_Keyword2
//   baths      -> LM_Dec_3
//   year built -> YearBuilt
//
// Every value is passed as a `?` placeholder — never string-concatenated —
// so this layer is safe against SQL injection.

function buildPropertyQuery(filters = {}) {
  const conditions = [];
  const values = [];

  if (filters.city) {
    // Case-insensitive, whitespace-tolerant city match.
    conditions.push('LOWER(TRIM(L_City)) = LOWER(TRIM(?))');
    values.push(filters.city);
  }
  if (filters.zipcode) {
    conditions.push('L_Zip = ?');
    values.push(filters.zipcode);
  }
  if (filters.minPrice !== undefined) {
    conditions.push('L_SystemPrice >= ?');
    values.push(filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    conditions.push('L_SystemPrice <= ?');
    values.push(filters.maxPrice);
  }
  if (filters.beds !== undefined) {
    conditions.push('L_Keyword2 >= ?');
    values.push(filters.beds);
  }
  if (filters.baths !== undefined) {
    conditions.push('LM_Dec_3 >= ?');
    values.push(filters.baths);
  }
  if (filters.minYearBuilt !== undefined) {
    conditions.push('YearBuilt >= ?');
    values.push(filters.minYearBuilt);
  }
  if (filters.maxYearBuilt !== undefined) {
    conditions.push('YearBuilt <= ?');
    values.push(filters.maxYearBuilt);
  }

  const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  return { whereClause, values };
}

module.exports = { buildPropertyQuery };
