# Week 9 — Part B: Performance Optimization

This document covers checkpoint items 52–54 for the `rets` MySQL database and the
`/api/properties` endpoint. Items 55 (Error Boundary) and 56 (console warnings) are
frontend code changes, summarized at the bottom.

> ⚠️ **You must run the EXPLAIN and timing commands yourself against your local
> MySQL** (`localhost:3306`, database `rets`) and paste the real numbers into the
> tables below. I can read your code but I cannot reach your database from here, so
> the "before/after" cells are left blank for you to fill in. Everything else — the
> query, the index DDL, and the column-by-column interpretation — is ready to use.

---

## 52. EXPLAIN on the most complex filter query

### The query

The heaviest query the app runs is `GET /api/properties` with **every** filter
supplied at once (city + zip + price range + beds + baths). Reconstructed from
`routes/properties.js`, it is:

```sql
EXPLAIN
SELECT *
FROM rets_property
WHERE LOWER(TRIM(L_City)) = LOWER(TRIM('Portland'))
  AND L_Zip = '97201'
  AND L_SystemPrice >= 200000
  AND L_SystemPrice <= 800000
  AND L_Keyword2 >= 3        -- beds
  AND LM_Dec_3   >= 2        -- baths
LIMIT 20 OFFSET 0;
```

Run it and also run the `SELECT COUNT(*) ... WHERE ...` variant, because the route
fires **two** queries per request (a COUNT for pagination totals and the SELECT for
the page). Both scan the same rows, so both benefit from the same indexes.

### What each EXPLAIN column means (MySQL)

| Column | What it tells you | What to look for |
|---|---|---|
| `id` | Query/sub-query number. One row per table accessed. | With a single table you'll see just `1`. |
| `select_type` | Kind of SELECT (`SIMPLE`, `SUBQUERY`, `PRIMARY`…). | `SIMPLE` here — no subqueries or unions. |
| `table` | Which table this row describes. | `rets_property`. |
| `partitions` | Partitions read (if the table is partitioned). | Usually `NULL` for this table. |
| `type` | **The join/access type — the single most important field.** How MySQL finds rows. | Best→worst: `const` → `eq_ref` → `ref` → `range` → `index` → `ALL`. `ALL` = full table scan (bad on a big table). You want `ref` or `range`. |
| `possible_keys` | Indexes MySQL *could* have used. | `NULL` here before you add indexes. |
| `key` | The index MySQL *actually* chose. | `NULL` = no index used = full scan. After indexing you want to see one of your new index names. |
| `key_len` | Bytes of the index used. | Longer = more of a composite index is being used. |
| `ref` | What the index is compared against (a column or `const`). | `const` for your literal filter values. |
| `rows` | **Estimated rows MySQL must examine.** | This is your before/after headline number. Lower is better. Before indexing it ≈ the whole table. |
| `filtered` | % of examined rows expected to satisfy the WHERE. | Higher % = the index is doing more of the work. |
| `Extra` | Extra work notes. | `Using where` = filtering rows after reading. `Using index` = covering index (great). **`Using filesort`** or **`Using temporary`** = sorting/grouping in memory (watch for these once you add ORDER BY in Part A). |

### Expected result BEFORE indexes

With no indexes matching the WHERE columns you will almost certainly see:

- `type = ALL` (full table scan)
- `key = NULL`
- `rows` ≈ the full row count of `rets_property`
- `Extra = Using where`

Paste your real output:

| Field | Value (before) |
|---|---|
| `type` | |
| `key` | |
| `rows` | |
| `Extra` | |
| Query time | ` ` ms |

To time it, wrap the actual SELECT (not EXPLAIN) like this and read `Duration`:

```sql
SET profiling = 1;
SELECT * FROM rets_property WHERE /* ...full filter... */ LIMIT 20;
SHOW PROFILES;
```

---

## 53. Add composite indexes and measure the improvement

### ⚠️ Critical finding #1 — `LOWER(TRIM(L_City))` blocks the index

Your city filter is `LOWER(TRIM(L_City)) = LOWER(TRIM(?))`. Wrapping the **column**
in functions makes the predicate *non-sargable*: MySQL must compute
`LOWER(TRIM(L_City))` for every row, so a plain `INDEX (L_City)` **cannot be used**.
You have two ways to fix it (pick one):

- **Option A (simplest): drop the functions.** MySQL's default string collations
  (e.g. `utf8mb4_general_ci`, `latin1_swedish_ci`) are already **case-insensitive**,
  so `L_City = ?` matches `portland`/`Portland`/`PORTLAND` on its own. If stray
  whitespace in the data is the only reason for `TRIM`, clean the data once instead
  of trimming on every query. Then a normal `INDEX (L_City)` works.
- **Option B (keep the functions): add a functional index** (MySQL 8.0.13+):
  ```sql
  ALTER TABLE rets_property ADD INDEX idx_city_expr ((LOWER(TRIM(L_City))));
  ```
  The indexed expression must match the WHERE expression *exactly* for it to be used.

The `indexes.sql` file ships both so you can choose.

### ⚠️ Critical finding #2 — check the column data types first

RETS dumps frequently store numeric fields as `VARCHAR`/`TEXT`. If `L_SystemPrice`,
`L_Keyword2`, or `LM_Dec_3` are text columns, then:

- Range filters still *work* numerically (MySQL coerces the string), but the coercion
  **prevents clean index use** and can force full scans.
- **Sorting (Part A) will be wrong**: text sort makes `"1000000"` come *before*
  `"999999"`. You'd need `CAST(L_SystemPrice AS UNSIGNED)`.

Run this before indexing and note the types:

```sql
SHOW COLUMNS FROM rets_property
WHERE Field IN ('L_City','L_Zip','L_SystemPrice','L_Keyword2','LM_Dec_3','L_ListingDate','L_UpdateDate');
```

If any numeric filter/sort column is a string type, tell me — the index strategy and
the Part A sort whitelist both change (we'd index a generated numeric column).

### Recommended composite indexes

Rationale: index the columns that appear together most often, ordering each composite
with the **equality column first, range column second** (MySQL can use one range
column per index and only as the trailing used part).

```sql
-- Price alone (very common: "under $X")
CREATE INDEX idx_price ON rets_property (L_SystemPrice);

-- City + price (the classic combo). Requires finding #1 fixed for the L_City part.
CREATE INDEX idx_city_price ON rets_property (L_City, L_SystemPrice);

-- Zip lookups (exact match)
CREATE INDEX idx_zip ON rets_property (L_Zip);

-- City + beds + baths (browse a city then narrow rooms)
CREATE INDEX idx_city_beds_baths ON rets_property (L_City, L_Keyword2, LM_Dec_3);
```

After creating indexes, always run `ANALYZE TABLE rets_property;` so the optimizer
refreshes its statistics, then re-run EXPLAIN.

### Measurement table (fill in real numbers)

| Metric | Before indexes | After indexes | Improvement |
|---|---|---|---|
| `type` | `ALL` (expected) | `ref` / `range` (target) | |
| `key` | `NULL` | e.g. `idx_city_price` | |
| `rows` examined | | | |
| Query time (ms) | | | |

A good result: `type` moves from `ALL` to `range`/`ref`, and `rows` drops from
the full table count to a few hundred or fewer.

---

## 54. Request logging with response time — ALREADY DONE ✅

Your `server.js` middleware already records and logs milliseconds:

```js
app.use((req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${timestamp} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
});
```

This meets the checkpoint. `res.on('finish', ...)` correctly fires after the response
is sent, so `duration` is the true end-to-end handling time.

**Optional enhancement** (only if you want to flag slow queries) — mark anything over
a threshold so slow requests stand out in the log:

```js
res.on('finish', () => {
  const duration = Date.now() - start;
  const slow = duration > 500 ? '  <-- SLOW' : '';
  console.log(`${timestamp} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms${slow}`);
});
```

---

## 55 & 56 — Frontend changes (summary)

- **Error Boundary (55):** new `src/components/ErrorBoundary.js` (class component using
  `getDerivedStateFromError` + `componentDidCatch`), wired around `<Routes>` in
  `src/App.js`. **To test it:** temporarily add `throw new Error('boom');` at the top of
  any page component (e.g. `ListingsPage`), load the page, confirm the recovery UI shows
  instead of a blank screen, then remove the throw.
- **Console warning (56):** `src/components/PropertyImageGallery.js` mapped its thumbnail
  `<img>` elements without a `key`, triggering *"Each child in a list should have a unique
  key prop."* Fixed by adding `key={index}`. This was the only missing-key warning in the
  codebase (Listings, Pagination, and DetailPage maps already had keys). After
  `npm start`, check the browser console — if any environment-specific warnings remain,
  send them over and I'll clear them.
