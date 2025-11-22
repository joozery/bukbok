// Database Configuration
export const DB_CONFIG = {
  host: '145.223.21.117',
  user: 'debian-sys-maint',
  password: 'Str0ngP@ssw0rd!',
  database: 'bukbok_db',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Cloudinary Configuration
export const CLOUDINARY_CONFIG = {
  cloud_name: 'dv8sfl9fa',
  api_key: '415138136246786',
  api_secret: 'zUn3tC1Jwbyebw6FjfWMMBMdXGo'
};

// JWT Configuration
export const JWT_CONFIG = {
  secret: 'bukbok-super-secret-key-change-in-production-2024',
  expiresIn: '7d'
};

// Server Configuration
export const SERVER_CONFIG = {
  port: process.env.PORT || 5001,
  env: process.env.NODE_ENV || 'development'
};

// CORS Configuration
export const CORS_CONFIG = {
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
};

