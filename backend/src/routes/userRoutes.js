import express from 'express';
import { 
  getAllAdmins, 
  createAdmin, 
  deleteAdmin, 
  removeAdminPrivilege,
  getAllUsers,
  deleteUser 
} from '../controllers/userController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Admin management routes (Admin only)
router.get('/admins', authMiddleware, adminMiddleware, getAllAdmins);
router.post('/admins', authMiddleware, adminMiddleware, createAdmin);
router.delete('/admins/:id', authMiddleware, adminMiddleware, deleteAdmin);
router.patch('/admins/:id/remove-privilege', authMiddleware, adminMiddleware, removeAdminPrivilege);

// User management routes (Admin only)
router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.delete('/users/:id', authMiddleware, adminMiddleware, deleteUser);

export default router;

