import bcrypt from 'bcryptjs';
import db from '../config/database.js';

// Get all admin users
export const getAllAdmins = async (req, res) => {
  try {
    const [admins] = await db.query(`
      SELECT 
        id, 
        email, 
        name, 
        is_admin as isAdmin, 
        created_at as createdAt 
      FROM users 
      WHERE is_admin = TRUE
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      data: admins  // Send array directly
    });
  } catch (error) {
    console.error('Get all admins error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      data: []
    });
  }
};

// Create new admin
export const createAdmin = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกอีเมลและรหัสผ่าน'
      });
    }

    // Check if user already exists
    const [existingUsers] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'อีเมลนี้มีอยู่แล้ว'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const [result] = await db.query(
      'INSERT INTO users (email, password, name, is_admin) VALUES (?, ?, ?, TRUE)',
      [email, hashedPassword, name || email.split('@')[0]]
    );

    res.status(201).json({
      success: true,
      message: 'สร้าง Admin สำเร็จ',
      data: {
        id: result.insertId,
        email,
        name: name || email.split('@')[0],
        isAdmin: true
      }
    });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการสร้าง Admin'
    });
  }
};

// Delete admin
export const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if admin exists
    const [admins] = await db.query(
      'SELECT * FROM users WHERE id = ? AND is_admin = TRUE',
      [id]
    );

    if (admins.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบ Admin'
      });
    }

    // Don't allow deleting yourself
    if (admins[0].id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'ไม่สามารถลบตัวเองได้'
      });
    }

    // Delete admin
    await db.query('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'ลบ Admin สำเร็จ'
    });
  } catch (error) {
    console.error('Delete admin error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการลบ Admin'
    });
  }
};

// Update admin to regular user (remove admin privileges)
export const removeAdminPrivilege = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if admin exists
    const [admins] = await db.query(
      'SELECT * FROM users WHERE id = ? AND is_admin = TRUE',
      [id]
    );

    if (admins.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบ Admin'
      });
    }

    // Don't allow removing privileges from yourself
    if (admins[0].id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'ไม่สามารถลบสิทธิ์ตัวเองได้'
      });
    }

    // Remove admin privilege
    await db.query('UPDATE users SET is_admin = FALSE WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'ลบสิทธิ์ Admin สำเร็จ'
    });
  } catch (error) {
    console.error('Remove admin privilege error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด'
    });
  }
};

// Get all users (for user management)
export const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT 
        u.id, 
        u.email, 
        u.name, 
        u.is_admin as isAdmin, 
        u.created_at as createdAt,
        COUNT(o.id) as orderCount
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      WHERE u.is_admin = FALSE
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    res.json({
      success: true,
      data: users  // Send array directly
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      data: []
    });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const [users] = await db.query('SELECT * FROM users WHERE id = ?', [id]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบผู้ใช้'
      });
    }

    // Don't allow deleting yourself
    if (users[0].id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'ไม่สามารถลบตัวเองได้'
      });
    }

    // Delete user
    await db.query('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'ลบผู้ใช้สำเร็จ'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการลบผู้ใช้'
    });
  }
};

