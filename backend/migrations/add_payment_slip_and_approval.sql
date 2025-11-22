-- Drop existing columns if they exist (ignore errors)
ALTER TABLE placed_images DROP COLUMN IF EXISTS payment_slip_url;
ALTER TABLE placed_images DROP COLUMN IF EXISTS status;
ALTER TABLE placed_images DROP COLUMN IF EXISTS approved_by;
ALTER TABLE placed_images DROP COLUMN IF EXISTS approved_at;

ALTER TABLE orders DROP COLUMN IF EXISTS payment_slip_url;
ALTER TABLE orders DROP COLUMN IF EXISTS approval_status;
ALTER TABLE orders DROP COLUMN IF EXISTS approved_by;
ALTER TABLE orders DROP COLUMN IF EXISTS approved_at;

-- Add new columns to placed_images
ALTER TABLE placed_images 
ADD COLUMN payment_slip_url VARCHAR(500) AFTER image_url,
ADD COLUMN status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' AFTER is_hidden,
ADD COLUMN approved_by INT AFTER status,
ADD COLUMN approved_at TIMESTAMP NULL AFTER approved_by;

-- Add index for status
ALTER TABLE placed_images ADD INDEX IF NOT EXISTS idx_status (status);

-- Add new columns to orders
ALTER TABLE orders
ADD COLUMN payment_slip_url VARCHAR(500) AFTER amount,
ADD COLUMN approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' AFTER payment_slip_url,
ADD COLUMN approved_by INT AFTER approval_status,
ADD COLUMN approved_at TIMESTAMP NULL AFTER approved_by;

-- Add index for approval_status
ALTER TABLE orders ADD INDEX IF NOT EXISTS idx_approval_status (approval_status);

-- Show results
SELECT 'Migration completed successfully!' as message;
