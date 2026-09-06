-- ============================================================
-- Week 9 Part B — Composite indexes for rets_property
-- Run against the `rets` database (MySQL).
--
-- WORKFLOW:
--   1. Run EXPLAIN on the full-filter query and record the "before" numbers.
--   2. (Optional but recommended) Verify column types — see step 0.
--   3. Fix the L_City function issue (choose Option A or B below).
--   4. Create the indexes.
--   5. ANALYZE TABLE, then re-run EXPLAIN and record the "after" numbers.
-- ============================================================

-- ------------------------------------------------------------
-- STEP 0 — Check data types before indexing.
-- RETS dumps often store numbers as VARCHAR/TEXT, which breaks
-- index use AND numeric sorting. If any of these are string
-- types, do not index them raw — cast/generate a numeric column.
-- ------------------------------------------------------------
SHOW COLUMNS FROM rets_property
WHERE Field IN ('L_City','L_Zip','L_SystemPrice','L_Keyword2','LM_Dec_3','L_ListingDate','L_UpdateDate');


-- ------------------------------------------------------------
-- STEP 1 — BEFORE snapshot (record type / key / rows / Extra)
-- ------------------------------------------------------------
EXPLAIN
SELECT *
FROM rets_property
WHERE LOWER(TRIM(L_City)) = LOWER(TRIM('Portland'))
  AND L_Zip = '97201'
  AND L_SystemPrice >= 200000
  AND L_SystemPrice <= 800000
  AND L_Keyword2 >= 3
  AND LM_Dec_3   >= 2
LIMIT 20 OFFSET 0;


-- ------------------------------------------------------------
-- STEP 2 — Fix the non-sargable city filter (pick ONE).
--
-- Option A: rely on case-insensitive collation and drop LOWER()/TRIM()
--   in routes/properties.js so a plain index on L_City is usable:
--       conditions.push('L_City = ?');   // instead of LOWER(TRIM(L_City)) = LOWER(TRIM(?))
--   Then idx_city_price / idx_city_beds_baths below will work as-is.
--
-- Option B: keep LOWER(TRIM(...)) in the query and add a functional
--   index whose expression matches EXACTLY (MySQL 8.0.13+):
-- ------------------------------------------------------------
-- ALTER TABLE rets_property ADD INDEX idx_city_expr ((LOWER(TRIM(L_City))));


-- ------------------------------------------------------------
-- STEP 3 — Create composite / single-column indexes.
-- (Equality columns first, one range column trailing.)
-- ------------------------------------------------------------
CREATE INDEX idx_price            ON rets_property (L_SystemPrice);
CREATE INDEX idx_city_price       ON rets_property (L_City, L_SystemPrice);
CREATE INDEX idx_zip              ON rets_property (L_Zip);
CREATE INDEX idx_city_beds_baths  ON rets_property (L_City, L_Keyword2, LM_Dec_3);

-- Refresh optimizer statistics so it will actually pick the new indexes.
ANALYZE TABLE rets_property;


-- ------------------------------------------------------------
-- STEP 4 — AFTER snapshot. Compare type/key/rows against STEP 1.
-- Target: type ALL -> range/ref, key NULL -> idx_*, rows drops sharply.
-- ------------------------------------------------------------
EXPLAIN
SELECT *
FROM rets_property
WHERE L_City = 'Portland'          -- if you chose Option A; else keep LOWER(TRIM(...))
  AND L_Zip = '97201'
  AND L_SystemPrice >= 200000
  AND L_SystemPrice <= 800000
  AND L_Keyword2 >= 3
  AND LM_Dec_3   >= 2
LIMIT 20 OFFSET 0;


-- ------------------------------------------------------------
-- ROLLBACK (if you need to drop them and retry)
-- ------------------------------------------------------------
-- DROP INDEX idx_price           ON rets_property;
-- DROP INDEX idx_city_price      ON rets_property;
-- DROP INDEX idx_zip             ON rets_property;
-- DROP INDEX idx_city_beds_baths ON rets_property;
-- DROP INDEX idx_city_expr       ON rets_property;
