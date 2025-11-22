import express from 'express';
import { 
  getGridConfig, 
  updateGridConfig, 
  getPaymentSettings, 
  updatePaymentSettings 
} from '../controllers/adminController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/grid-config', getGridConfig);
router.get('/payment-settings', getPaymentSettings);

// Protected routes (Admin only)
router.put('/grid-config', authMiddleware, adminMiddleware, updateGridConfig);
router.put('/payment-settings', authMiddleware, adminMiddleware, updatePaymentSettings);

export default router;

