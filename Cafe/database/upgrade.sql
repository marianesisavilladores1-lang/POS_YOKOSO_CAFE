-- Yokoso Cafe POS - Upgrade script for new features
-- Run this to add: stock, payment_method, order status queue, forgot password

USE cafe;

-- Add stock to menu_items (run once; ignore error if column exists)
ALTER TABLE menu_items ADD COLUMN stock INT DEFAULT 10;

-- Add payment_method to orders
ALTER TABLE orders ADD COLUMN payment_method VARCHAR(20) DEFAULT 'cash';

-- Extend order status (pending, preparing, ready, completed)
ALTER TABLE orders MODIFY COLUMN status VARCHAR(20) DEFAULT 'pending';

-- Add reset token columns to users for forgot password
ALTER TABLE users ADD COLUMN reset_token VARCHAR(64) NULL;
ALTER TABLE users ADD COLUMN reset_token_expires DATETIME NULL;

-- Update existing orders to have payment_method if column was just added
UPDATE orders SET payment_method = 'cash' WHERE payment_method IS NULL OR payment_method = '';

-- Set default stock for existing menu items that may not have it
UPDATE menu_items SET stock = COALESCE(stock, 10) WHERE stock IS NULL;
