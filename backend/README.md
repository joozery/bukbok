# Bukbok Board - Backend API

Backend API สำหรับ Bukbok Board สร้างด้วย Node.js, Express, MySQL และ Cloudinary

## 🚀 Features

- ✅ User Authentication (Register/Login) with JWT
- ✅ Image Upload to Cloudinary
- ✅ MySQL Database Integration
- ✅ Order Management
- ✅ Admin Panel API
- ✅ Grid Configuration
- ✅ Payment Settings

## 📋 Prerequisites

- Node.js v16+ 
- MySQL Database
- Cloudinary Account

## 🛠️ Installation

### 1. ติดตั้ง Dependencies

```bash
cd backend
npm install
```

### 2. การตั้งค่า Database

ข้อมูล Database ถูกกำหนดไว้ใน `src/config/config.js`:
- Host: 145.223.21.117
- User: debian-sys-maint
- Password: Str0ngP@ssw0rd!
- Database: bukbok_db

Database tables จะถูกสร้างอัตโนมัติเมื่อ server เริ่มทำงาน

### 3. Cloudinary Configuration

Cloudinary credentials ถูกกำหนดไว้ใน `src/config/config.js`:
- Cloud Name: dv8sfl9fa
- API Key: 415138136246786
- API Secret: zUn3tC1Jwbyebw6FjfWMMBMdXGo

## 🏃 Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Server จะรันที่ http://localhost:5000

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - สมัครสมาชิก
- `POST /api/auth/login` - เข้าสู่ระบบ
- `GET /api/auth/me` - ดูข้อมูลผู้ใช้ปัจจุบัน (ต้อง login)

### Images
- `GET /api/images` - ดูรูปภาพทั้งหมด
- `POST /api/images/upload` - อัพโหลดรูปภาพ (ต้อง login)
- `PATCH /api/images/:id/toggle-visibility` - ซ่อน/แสดงรูปภาพ (Admin only)
- `DELETE /api/images/:id` - ลบรูปภาพ (Admin only)

### Orders
- `POST /api/orders` - สร้างคำสั่งซื้อ (ต้อง login)
- `GET /api/orders/my-orders` - ดูคำสั่งซื้อของตัวเอง (ต้อง login)
- `GET /api/orders` - ดูคำสั่งซื้อทั้งหมด (Admin only)

### Admin Settings
- `GET /api/admin/grid-config` - ดูการตั้งค่าบอร์ด
- `PUT /api/admin/grid-config` - อัพเดทการตั้งค่าบอร์ด (Admin only)
- `GET /api/admin/payment-settings` - ดูการตั้งค่าการชำระเงิน
- `PUT /api/admin/payment-settings` - อัพเดทการตั้งค่าการชำระเงิน (Admin only)

## 🔐 Authentication

API ใช้ JWT (JSON Web Token) สำหรับ authentication

### การส่ง Token
ส่ง token ใน Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

### การสร้าง Admin User
Admin user สามารถสร้างได้โดยการตั้งค่า `is_admin = TRUE` ใน database:

```sql
UPDATE users SET is_admin = TRUE WHERE email = 'admin@example.com';
```

## 📊 Database Schema

### users
- id (INT, PRIMARY KEY)
- email (VARCHAR, UNIQUE)
- password (VARCHAR, hashed)
- name (VARCHAR)
- is_admin (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### placed_images
- id (INT, PRIMARY KEY)
- user_id (INT, FOREIGN KEY)
- image_url (VARCHAR)
- cloudinary_id (VARCHAR)
- x_position (INT)
- y_position (INT)
- width (INT)
- height (INT)
- is_hidden (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### orders
- id (INT, PRIMARY KEY)
- order_id (VARCHAR, UNIQUE)
- user_id (INT, FOREIGN KEY)
- username (VARCHAR)
- block_count (INT)
- amount (DECIMAL)
- x_position (INT)
- y_position (INT)
- width (INT)
- height (INT)
- image_id (INT, FOREIGN KEY)
- payment_status (VARCHAR)
- created_at (TIMESTAMP)

### grid_config
- id (INT, PRIMARY KEY)
- grid_width (INT)
- grid_height (INT)
- price_per_block (DECIMAL)
- updated_at (TIMESTAMP)

### payment_settings
- id (INT, PRIMARY KEY)
- promptpay_id (VARCHAR)
- qr_code_url (VARCHAR)
- updated_at (TIMESTAMP)

## 🧪 Testing API

### ใช้ curl
```bash
# Health check
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 📝 Notes

- ⚠️ ในการใช้งานจริง (Production) ควรเปลี่ยน JWT_SECRET เป็นค่าที่ปลอดภัยกว่า
- ⚠️ ควรใช้ HTTPS ในการ deploy จริง
- ⚠️ ควรตั้งค่า rate limiting สำหรับ API endpoints
- ⚠️ รหัสผ่านจะถูก hash ด้วย bcrypt ก่อนบันทึกลง database

## 🐛 Troubleshooting

### ไม่สามารถเชื่อมต่อ Database
- ตรวจสอบว่า MySQL server ทำงานอยู่
- ตรวจสอบ credentials ใน `src/config/config.js`
- ตรวจสอบว่า database `bukbok_db` ถูกสร้างแล้ว

### Image Upload ล้มเหลว
- ตรวจสอบ Cloudinary credentials
- ตรวจสอบขนาดไฟล์ (max 10MB)
- ตรวจสอบว่าไฟล์เป็นรูปภาพ

## 👨‍💻 Development

### Project Structure
```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── server.js        # Main server file
├── package.json
└── README.md
```

## 📞 Support

หากพบปัญหาหรือต้องการความช่วยเหลือ กรุณาติดต่อทีมพัฒนา

