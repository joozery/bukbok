import db from '../config/database.js';

// Create order
export const createOrder = async (req, res) => {
  try {
    const { blockCount, amount, x, y, width, height, imageId } = req.body;
    const userId = req.user.id;
    const username = req.user.email.split('@')[0];

    const orderId = `ORDER-${Date.now()}`;

    const [result] = await db.query(
      `INSERT INTO orders (order_id, user_id, username, block_count, amount, x_position, y_position, width, height, image_id, payment_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderId, userId, username, blockCount, amount, x, y, width, height, imageId, 'completed']
    );

    res.status(201).json({
      success: true,
      message: 'สร้างคำสั่งซื้อสำเร็จ',
      data: {
        orderId,
        id: result.insertId
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการสร้างคำสั่งซื้อ'
    });
  }
};

// Get all orders (Admin only)
export const getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT 
        o.id,
        o.order_id as orderId,
        o.user_id as userId,
        o.username,
        o.block_count as blockCount,
        o.amount,
        o.payment_slip_url as paymentSlipUrl,
        o.approval_status as approvalStatus,
        o.approved_by as approvedBy,
        o.approved_at as approvedAt,
        o.x_position as xPosition,
        o.y_position as yPosition,
        o.width,
        o.height,
        o.image_id as imageId,
        o.payment_status as paymentStatus,
        o.created_at as createdAt,
        u.email as userEmail,
        u.name as userName,
        pi.image_url as imageUrl
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN placed_images pi ON o.image_id = pi.id
      ORDER BY o.created_at DESC
    `);

    res.json({
      success: true,
      data: orders  // Send array directly
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      data: []
    });
  }
};

// Get user orders
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const [orders] = await db.query(`
      SELECT 
        o.*,
        pi.image_url
      FROM orders o
      LEFT JOIN placed_images pi ON o.image_id = pi.id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `, [userId]);

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด'
    });
  }
};

