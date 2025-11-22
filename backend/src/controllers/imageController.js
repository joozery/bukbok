import cloudinary from '../config/cloudinary.js';
import db from '../config/database.js';

// Upload image to Cloudinary and save to database
export const uploadImage = async (req, res) => {
  try {
    const { x, y, width, height } = req.body;
    const userId = req.user.id;

    if (!req.files || !req.files.image) {
      return res.status(400).json({
        success: false,
        message: 'ไม่พบไฟล์รูปภาพ'
      });
    }

    // Upload main image to Cloudinary
    const imageFile = req.files.image[0];
    const b64 = Buffer.from(imageFile.buffer).toString('base64');
    const dataURI = `data:${imageFile.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'bukbok_board',
      resource_type: 'auto'
    });

    // Upload payment slip if provided
    let paymentSlipUrl = null;
    if (req.files.paymentSlip && req.files.paymentSlip[0]) {
      const slipFile = req.files.paymentSlip[0];
      const slipB64 = Buffer.from(slipFile.buffer).toString('base64');
      const slipDataURI = `data:${slipFile.mimetype};base64,${slipB64}`;

      const slipResult = await cloudinary.uploader.upload(slipDataURI, {
        folder: 'bukbok_board/payment_slips',
        resource_type: 'auto'
      });
      
      paymentSlipUrl = slipResult.secure_url;
    }

    // Save to database with 'pending' status
    const [dbResult] = await db.query(
      `INSERT INTO placed_images 
       (user_id, image_url, cloudinary_id, x_position, y_position, width, height, payment_slip_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [userId, result.secure_url, result.public_id, x, y, width, height, paymentSlipUrl]
    );

    // Create order record
    const orderId = `ORD-${Date.now()}-${userId}`;
    const blockCount = parseInt(width) * parseInt(height);
    
    // Get price per block from grid_config
    const [gridConfig] = await db.query('SELECT price_per_block FROM grid_config LIMIT 1');
    const pricePerBlock = gridConfig[0]?.price_per_block || 10;
    const amount = blockCount * pricePerBlock;

    await db.query(
      `INSERT INTO orders 
       (order_id, user_id, block_count, amount, x_position, y_position, width, height, image_id, payment_slip_url, approval_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [orderId, userId, blockCount, amount, x, y, width, height, dbResult.insertId, paymentSlipUrl]
    );

    res.status(201).json({
      success: true,
      message: 'ส่งคำสั่งซื้อสำเร็จ กรุณารอแอดมินอนุมัติ',
      data: {
        id: dbResult.insertId,
        imageUrl: result.secure_url,
        cloudinaryId: result.public_id,
        paymentSlipUrl,
        x,
        y,
        width,
        height,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ'
    });
  }
};

// Get all placed images
export const getAllImages = async (req, res) => {
  try {
    const [images] = await db.query(`
      SELECT 
        pi.id,
        pi.user_id as userId,
        pi.image_url as imageUrl,
        pi.payment_slip_url as paymentSlipUrl,
        pi.cloudinary_id as cloudinaryId,
        pi.x_position as gridX,
        pi.y_position as gridY,
        pi.width as gridWidth,
        pi.height as gridHeight,
        pi.is_hidden as isHidden,
        pi.status,
        pi.approved_by as approvedBy,
        pi.approved_at as approvedAt,
        pi.created_at as createdAt,
        u.email as userEmail,
        u.name as userName
      FROM placed_images pi
      LEFT JOIN users u ON pi.user_id = u.id
      ORDER BY pi.created_at DESC
    `);

    res.json({
      success: true,
      data: images // Send array directly
    });
  } catch (error) {
    console.error('Get all images error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      data: [] // Return empty array on error
    });
  }
};

// Get public images (only approved and non-hidden images for main board)
export const getPublicImages = async (req, res) => {
  try {
    const [images] = await db.query(`
      SELECT 
        pi.id,
        pi.image_url as imageUrl,
        pi.x_position as gridX,
        pi.y_position as gridY,
        pi.width as gridWidth,
        pi.height as gridHeight,
        pi.created_at as createdAt
      FROM placed_images pi
      WHERE pi.is_hidden = FALSE AND pi.status = 'approved'
      ORDER BY pi.created_at ASC
    `);

    res.json({
      success: true,
      data: images
    });
  } catch (error) {
    console.error('Get public images error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด',
      data: []
    });
  }
};

// Toggle image visibility (Admin only)
export const toggleImageVisibility = async (req, res) => {
  try {
    const { id } = req.params;

    const [images] = await db.query(
      'SELECT is_hidden FROM placed_images WHERE id = ?',
      [id]
    );

    if (images.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบรูปภาพ'
      });
    }

    const newHiddenStatus = !images[0].is_hidden;

    await db.query(
      'UPDATE placed_images SET is_hidden = ? WHERE id = ?',
      [newHiddenStatus, id]
    );

    res.json({
      success: true,
      message: newHiddenStatus ? 'ซ่อนรูปภาพแล้ว' : 'แสดงรูปภาพแล้ว',
      data: { isHidden: newHiddenStatus }
    });
  } catch (error) {
    console.error('Toggle visibility error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด'
    });
  }
};

// Delete image (Admin only)
export const deleteImage = async (req, res) => {
  try {
    const { id } = req.params;

    const [images] = await db.query(
      'SELECT cloudinary_id FROM placed_images WHERE id = ?',
      [id]
    );

    if (images.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบรูปภาพ'
      });
    }

    // Delete from Cloudinary
    if (images[0].cloudinary_id) {
      await cloudinary.uploader.destroy(images[0].cloudinary_id);
    }

    // Delete from database
    await db.query('DELETE FROM placed_images WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'ลบรูปภาพสำเร็จ'
    });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการลบรูปภาพ'
    });
  }
};

// Approve image (Admin only)
export const approveImage = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const [images] = await db.query(
      'SELECT * FROM placed_images WHERE id = ?',
      [id]
    );

    if (images.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบรูปภาพ'
      });
    }

    // Update image status to approved
    await db.query(
      `UPDATE placed_images 
       SET status = 'approved', approved_by = ?, approved_at = NOW() 
       WHERE id = ?`,
      [adminId, id]
    );

    // Update related order status
    await db.query(
      `UPDATE orders 
       SET approval_status = 'approved', approved_by = ?, approved_at = NOW() 
       WHERE image_id = ?`,
      [adminId, id]
    );

    res.json({
      success: true,
      message: 'อนุมัติรูปภาพสำเร็จ'
    });
  } catch (error) {
    console.error('Approve image error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการอนุมัติรูปภาพ'
    });
  }
};

// Reject image (Admin only)
export const rejectImage = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const [images] = await db.query(
      'SELECT * FROM placed_images WHERE id = ?',
      [id]
    );

    if (images.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบรูปภาพ'
      });
    }

    // Update image status to rejected
    await db.query(
      `UPDATE placed_images 
       SET status = 'rejected', approved_by = ?, approved_at = NOW() 
       WHERE id = ?`,
      [adminId, id]
    );

    // Update related order status
    await db.query(
      `UPDATE orders 
       SET approval_status = 'rejected', approved_by = ?, approved_at = NOW() 
       WHERE image_id = ?`,
      [adminId, id]
    );

    res.json({
      success: true,
      message: 'ปฏิเสธรูปภาพสำเร็จ'
    });
  } catch (error) {
    console.error('Reject image error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการปฏิเสธรูปภาพ'
    });
  }
};

