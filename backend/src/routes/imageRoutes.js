import express from 'express';
import { uploadImage, getAllImages, getPublicImages, toggleImageVisibility, deleteImage, approveImage, rejectImage } from '../controllers/imageController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Public routes (no authentication required)
router.get('/public', getPublicImages); // For main board display

// Protected routes (Admin only)
router.get('/', authMiddleware, adminMiddleware, getAllImages); // For admin panel

// Protected routes (User)
router.post('/upload', authMiddleware, upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'paymentSlip', maxCount: 1 }
]), uploadImage);

// Protected routes (Admin)
router.patch('/:id/visibility', authMiddleware, adminMiddleware, toggleImageVisibility);
router.patch('/:id/approve', authMiddleware, adminMiddleware, approveImage);
router.patch('/:id/reject', authMiddleware, adminMiddleware, rejectImage);
router.delete('/:id', authMiddleware, adminMiddleware, deleteImage);

export default router;
