-- =============================================================================
-- DEVELOPMENT ONLY - DO NOT RUN ON PRODUCTION
-- =============================================================================
--
-- WHAT THIS DOES
-- --------------
-- Removes the guest-facing test data you've accumulated while building the
-- site (test bookings, test reviews, test guest accounts), so you can start
-- with a clean slate before real guests use it.
--
-- WHAT THIS NEVER TOUCHES
-- -----------------------
--   - admins               (a completely separate table - your admin login
--                            is never affected by this script at all)
--   - rooms                (your actual room inventory/config)
--   - room_maintenance     (maintenance records tied to real rooms)
--   - inventory_items, ingredient_mapping, menu_items  (kitchen/menu config)
--   - gallery_image, resort_settings                   (site content/config)
--
-- These are treated as reference/configuration data, not test data - if you
-- specifically want to clear any of them too, there are commented-out
-- sections at the bottom for that, but the default run leaves them alone.
--
-- ORDER MATTERS (foreign keys)
-- -----------------------------
--   bookings.user_id  -> users.id   (NOT NULL - a booking always has a user)
--   review.user_id    -> users.id   (nullable)
-- So bookings and review rows are deleted BEFORE the users they point to,
-- otherwise MySQL will reject the delete with a foreign key constraint error.
--
-- BEFORE YOU RUN THIS
-- --------------------
-- 1. TAKE A FULL DATABASE BACKUP FIRST:
--      mysqldump -u root -p vishwas_resort > vishwas_resort_backup.sql
-- 2. Double-check you're pointed at your LOCAL/DEV database, not production:
--      SELECT DATABASE();
-- 3. Run the SELECT COUNT(*) preview queries below FIRST and read the
--    numbers before uncommenting/running any DELETE.
--
-- HOW TO RUN (only once you're sure):
--   mysql -u root -p vishwas_resort < src/main/resources/db/DEV_ONLY_cleanup_test_data.sql
-- =============================================================================


-- =============================================================================
-- STEP 0 - PREVIEW: run these first and read the counts before deleting anything
-- =============================================================================
SELECT COUNT(*) AS bookings_to_delete FROM bookings;
SELECT COUNT(*) AS reviews_to_delete FROM review;
SELECT COUNT(*) AS users_to_delete FROM users;

-- Sanity check - confirms admins are a separate table and won't be touched.
SELECT COUNT(*) AS admin_accounts_untouched FROM admins;


-- =============================================================================
-- STEP 1 - DELETE BOOKINGS (references users.id - must go before users)
-- =============================================================================
-- Uncomment to run:
-- DELETE FROM bookings;


-- =============================================================================
-- STEP 2 - DELETE REVIEWS (references users.id - must go before users)
-- =============================================================================
-- Uncomment to run:
-- DELETE FROM review;


-- =============================================================================
-- STEP 3 - DELETE GUEST/USER ACCOUNTS
-- =============================================================================
-- Safe now that bookings and review rows referencing them are gone.
-- Admin accounts live in a completely separate `admins` table and are never
-- affected by this.
-- Uncomment to run:
-- DELETE FROM users;


-- =============================================================================
-- OPTIONAL - reference/config data, NOT deleted by default.
-- Only uncomment the specific lines below if you specifically also want to
-- reset these (e.g. you added test rooms or test menu items while building).
-- =============================================================================
-- DELETE FROM room_maintenance;
-- DELETE FROM ingredient_mapping;   -- delete before inventory_items/menu_items (FKs)
-- DELETE FROM inventory_items;
-- DELETE FROM menu_items;
-- DELETE FROM rooms;
-- DELETE FROM gallery_image;
-- (resort_settings is a single settings row - clearing it is rarely what you want)


-- =============================================================================
-- STEP 4 - RESET AUTO-INCREMENT COUNTERS (optional, cosmetic only)
-- =============================================================================
-- Only useful if you want booking/review/user IDs to start back at 1.
-- Uncomment to run:
-- ALTER TABLE bookings AUTO_INCREMENT = 1;
-- ALTER TABLE review AUTO_INCREMENT = 1;
-- ALTER TABLE users AUTO_INCREMENT = 1;
