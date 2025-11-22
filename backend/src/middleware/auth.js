import jwt from 'jsonwebtoken';
import { JWT_CONFIG } from '../config/config.js';

export const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'ไม่พบ Token การยืนยันตัวตน' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_CONFIG.secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token ไม่ถูกต้องหรือหมดอายุ' 
    });
  }
};

export const adminMiddleware = async (req, res, next) => {
  try {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ 
        success: false, 
        message: 'ต้องการสิทธิ์ Admin' 
      });
    }
    next();
  } catch (error) {
    return res.status(403).json({ 
      success: false, 
      message: 'เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์' 
    });
  }
};

