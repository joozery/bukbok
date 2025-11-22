import db from '../config/database.js';

// Initialize database tables
export const initializeDatabase = async () => {
  try {
    // Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        is_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create grid_config table
    await db.query(`
      CREATE TABLE IF NOT EXISTS grid_config (
        id INT PRIMARY KEY AUTO_INCREMENT,
        grid_width INT NOT NULL DEFAULT 100,
        grid_height INT NOT NULL DEFAULT 100,
        price_per_block DECIMAL(10, 2) NOT NULL DEFAULT 10.00,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert default grid config if not exists
    await db.query(`
      INSERT IGNORE INTO grid_config (id, grid_width, grid_height, price_per_block)
      VALUES (1, 100, 100, 10.00)
    `);

    // Create placed_images table
    await db.query(`
      CREATE TABLE IF NOT EXISTS placed_images (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT,
        image_url VARCHAR(500) NOT NULL,
        cloudinary_id VARCHAR(255),
        x_position INT NOT NULL,
        y_position INT NOT NULL,
        width INT NOT NULL,
        height INT NOT NULL,
        is_hidden BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Create orders table
    await db.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_id VARCHAR(100) UNIQUE NOT NULL,
        user_id INT,
        username VARCHAR(255),
        block_count INT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        x_position INT NOT NULL,
        y_position INT NOT NULL,
        width INT NOT NULL,
        height INT NOT NULL,
        image_id INT,
        payment_status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (image_id) REFERENCES placed_images(id) ON DELETE SET NULL
      )
    `);

    // Create payment_settings table
    await db.query(`
      CREATE TABLE IF NOT EXISTS payment_settings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        promptpay_id VARCHAR(20),
        qr_code_url VARCHAR(500),
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert default payment settings if not exists
    await db.query(`
      INSERT IGNORE INTO payment_settings (id, promptpay_id)
      VALUES (1, NULL)
    `);

    console.log('✅ Database tables initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
};

