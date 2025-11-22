import db from '../config/database.js';

// Get grid configuration
export const getGridConfig = async (req, res) => {
  try {
    const [configs] = await db.query('SELECT * FROM grid_config WHERE id = 1');

    res.json({
      success: true,
      data: {
        gridWidth: configs[0].grid_width,
        gridHeight: configs[0].grid_height,
        pricePerBlock: parseFloat(configs[0].price_per_block)
      }
    });
  } catch (error) {
    console.error('Get grid config error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด'
    });
  }
};

// Update grid configuration (Admin only)
export const updateGridConfig = async (req, res) => {
  try {
    const { gridWidth, gridHeight, pricePerBlock } = req.body;

    await db.query(
      `UPDATE grid_config 
       SET grid_width = ?, grid_height = ?, price_per_block = ?
       WHERE id = 1`,
      [gridWidth, gridHeight, pricePerBlock]
    );

    res.json({
      success: true,
      message: 'อัพเดทการตั้งค่าบอร์ดสำเร็จ',
      data: {
        gridWidth,
        gridHeight,
        pricePerBlock
      }
    });
  } catch (error) {
    console.error('Update grid config error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด'
    });
  }
};

// Get payment settings
export const getPaymentSettings = async (req, res) => {
  try {
    const [settings] = await db.query('SELECT * FROM payment_settings WHERE id = 1');

    res.json({
      success: true,
      data: {
        promptpayId: settings[0].promptpay_id,
        qrCodeUrl: settings[0].qr_code_url
      }
    });
  } catch (error) {
    console.error('Get payment settings error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด'
    });
  }
};

// Update payment settings (Admin only)
export const updatePaymentSettings = async (req, res) => {
  try {
    const { promptpayId } = req.body;

    // Generate QR code URL (using PromptPay QR service)
    const qrCodeUrl = promptpayId 
      ? `https://promptpay.io/${promptpayId}.png`
      : null;

    await db.query(
      `UPDATE payment_settings 
       SET promptpay_id = ?, qr_code_url = ?
       WHERE id = 1`,
      [promptpayId, qrCodeUrl]
    );

    res.json({
      success: true,
      message: 'อัพเดทการตั้งค่าการชำระเงินสำเร็จ',
      data: {
        promptpayId,
        qrCodeUrl
      }
    });
  } catch (error) {
    console.error('Update payment settings error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาด'
    });
  }
};

