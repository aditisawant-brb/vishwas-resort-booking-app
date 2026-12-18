-- =============================================================================
-- One-off manual fix for the live `vishwas_resort` MySQL database.
--
-- ROOT CAUSE
-- ----------
-- The InventoryItem entity (and every other class in the codebase - service,
-- seeder, DTOs, etc.) only ever reads/writes id, itemName, unit and
-- currentStock, which Hibernate maps to the columns id, item_name, unit and
-- current_stock. There is no `item` field and no `minimumRequired` /
-- `minimum_required` field anywhere in the Java code.
--
-- `spring.jpa.hibernate.ddl-auto=update` only ever ADDS missing
-- tables/columns; it never drops or renames existing ones. So at some point
-- earlier in this project's life the table had extra columns from an older
-- version of the entity (a plain `item` column, and a `minimum_required`
-- column presumably from an earlier "low stock threshold" design that was
-- later removed from the Java code). Both were apparently created NOT NULL
-- with no default. When the entity was simplified, Hibernate happily left
-- those orphaned NOT NULL columns sitting in the table, unused and unmapped.
--
-- Every INSERT that Hibernate generates only supplies values for the columns
-- it knows about (current_stock, item_name, unit), so MySQL rejects the
-- insert because the orphaned NOT NULL `item` / `minimum_required` columns
-- never get a value.
--
-- FIX
-- ---
-- Drop both orphaned columns. This is safe: no Java code, repository,
-- service, controller, or DTO in the project references a distinct `item`
-- field or any `minimumRequired` / `minimum_required` field - itemName,
-- unit, and currentStock are the only intended fields for this data.
--
-- Run this once, manually, against your MySQL database:
--   mysql -u root -p vishwas_resort < src/main/resources/db/fix_inventory_items_schema.sql
-- =============================================================================

-- Guarded so it's safe to re-run: only drops each column if it still exists.
SET @col_exists := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'inventory_items'
      AND COLUMN_NAME = 'item'
);

SET @sql := IF(@col_exists > 0,
    'ALTER TABLE inventory_items DROP COLUMN item',
    'SELECT ''inventory_items.item already removed - nothing to do'' AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @col_exists2 := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'inventory_items'
      AND COLUMN_NAME = 'minimum_required'
);

SET @sql2 := IF(@col_exists2 > 0,
    'ALTER TABLE inventory_items DROP COLUMN minimum_required',
    'SELECT ''inventory_items.minimum_required already removed - nothing to do'' AS status'
);

PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;
