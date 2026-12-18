-- =============================================================================
-- One-off manual fix for the live `vishwas_resort` MySQL database.
--
-- ROOT CAUSE
-- ----------
-- The `review` table has a `featured` column that is NOT NULL with no
-- DEFAULT. The Review entity never mapped this column at all, so every
-- Hibernate INSERT (guest review submission, admin-authored review) omitted
-- it entirely, and MySQL rejected the insert with:
--   Field 'featured' doesn't have a default value
--
-- `spring.jpa.hibernate.ddl-auto=update` only ADDS missing tables/columns -
-- it never alters an existing column's default, so simply mapping the field
-- in the entity is not enough to fix already-existing databases.
--
-- FIX
-- ---
-- 1. The Review entity now has a `featured` field (boolean, default false),
--    mapped to this column, so Hibernate includes it in every INSERT going
--    forward.
-- 2. This script gives the column itself a DEFAULT FALSE, so any other
--    insert path (or a future ddl-auto=update run against a fresh table)
--    behaves the same way. It does not touch existing row data.
--
-- Run this once, manually, against your MySQL database:
--   mysql -u root -p vishwas_resort < src/main/resources/db/fix_review_featured_schema.sql
-- =============================================================================

-- Guarded so it's safe to re-run.
SET @col_exists := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'review'
      AND COLUMN_NAME = 'featured'
);

SET @sql := IF(@col_exists > 0,
    'ALTER TABLE review MODIFY COLUMN featured BOOLEAN NOT NULL DEFAULT FALSE',
    'SELECT ''review.featured column not found - nothing to do'' AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Backfill any existing rows that may currently hold NULL in older MySQL
-- setups where the NOT NULL constraint was added loosely. Harmless no-op if
-- there are none.
UPDATE review SET featured = FALSE WHERE featured IS NULL;
