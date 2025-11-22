import express from 'express';
import { createOrder, getAllOrders, getUserOrders } from '../controllers/orderController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Protected routes (Admin) - must come first to avoid conflict
router.get('/all', authMiddleware, adminMiddleware, getAllOrders);

// Protected routes (User)
router.post('/', authMiddleware, createOrder);
router.get('/my-orders', authMiddleware, getUserOrders);

export default router;