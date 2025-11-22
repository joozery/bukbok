import express from 'express';
import cors from 'cors';
import { SERVER_CONFIG, CORS_CONFIG } from './config/config.js';
import { initializeDatabase } from './config/initDb.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// Middleware
app.use(cors(CORS_CONFIG));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Bukbok Backend API is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', userRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'ไม่พบเส้นทาง API ที่ร้องขอ'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์'
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Initialize database tables
    await initializeDatabase();

    // Start server
    app.listen(SERVER_CONFIG.port, () => {
      console.log('\n🚀 ========================================');
      console.log(`🎉 Bukbok Backend Server Started!`);
      console.log(`📡 Port: ${SERVER_CONFIG.port}`);
      console.log(`🌍 Environment: ${SERVER_CONFIG.env}`);
      console.log(`⏰ Started at: ${new Date().toLocaleString('th-TH')}`);
      console.log('🚀 ========================================\n');
      console.log(`📍 API Endpoints:`);
      console.log(`   - Health: http://localhost:${SERVER_CONFIG.port}/api/health`);
      console.log(`   - Auth: http://localhost:${SERVER_CONFIG.port}/api/auth`);
      console.log(`   - Images: http://localhost:${SERVER_CONFIG.port}/api/images`);
      console.log(`   - Orders: http://localhost:${SERVER_CONFIG.port}/api/orders`);
      console.log(`   - Admin: http://localhost:${SERVER_CONFIG.port}/api/admin`);
      console.log('\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;

