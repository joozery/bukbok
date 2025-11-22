-- Create Admin User Script
-- This script creates an admin user for Bukbok Board

-- Note: You need to register the user through the API first, then run this script to make them admin

-- Example: If you registered with email "admin@bukbok.com", run:
UPDATE users SET is_admin = TRUE WHERE email = 'admin@bukbok.com';

-- Check if user is now admin:
SELECT id, email, name, is_admin FROM users WHERE email = 'admin@bukbok.com';

-- Or make multiple users admin:
-- UPDATE users SET is_admin = TRUE WHERE email IN ('admin1@bukbok.com', 'admin2@bukbok.com');

-- List all admin users:
SELECT id, email, name, is_admin, created_at FROM users WHERE is_admin = TRUE;

