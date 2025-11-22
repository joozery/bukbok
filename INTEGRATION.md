# 🔗 Frontend-Backend Integration Guide

## ✅ สถานะปัจจุบัน

### Backend API
- ✅ Server รันที่: `http://localhost:5001`
- ✅ Database: MySQL (bukbok_db) - เชื่อมต่อสำเร็จ
- ✅ Cloudinary: เชื่อมต่อสำเร็จ
- ✅ Tables: สร้างครบทั้งหมดแล้ว

### Frontend Configuration
- ✅ API URL: `http://localhost:5001/api`
- ✅ Services: สร้างครบทั้งหมด
- ✅ AuthContext: อัพเดทให้ใช้ API จริง

## 📁 ไฟล์ที่สร้าง/แก้ไข

### Frontend

#### Configuration
- `src/config/api.js` - API endpoints configuration
- `.env.local` - Environment variables (VITE_API_URL)

#### Services
- `src/services/apiService.js` - HTTP request helper
- `src/services/authService.js` - Authentication service
- `src/services/adminService.js` - Admin operations
- `src/services/imageService.js` - Image upload service
- `src/services/orderService.js` - Order management

#### Context
- `src/context/AuthContext.jsx` - อัพเดทให้ใช้ API จริง

### Backend
- ✅ ครบทุกไฟล์ตามที่แจ้งไว้ก่อนหน้า

## 🚀 วิธีใช้งาน

### 1. เริ่ม Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Backend จะรันที่ http://localhost:5001

### 2. เริ่ม Frontend (Terminal 2)
```bash
npm run dev
```
Frontend จะรันที่ http://localhost:3001 (หรือ 3000)

## 🧪 ทดสอบ API

### Health Check
```bash
curl http://localhost:5001/api/health
```

### Register
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Grid Config
```bash
curl http://localhost:5001/api/admin/grid-config
```

## 📝 วิธีใช้ Services ใน Component

### 1. Authentication

```jsx
import { useAuth } from '@/context/AuthContext';

function LoginComponent() {
  const { login } = useAuth();

  const handleLogin = async () => {
    try {
      await login('email@example.com', 'password123');
      // Success! User logged in
    } catch (error) {
      console.error('Login failed:', error.message);
    }
  };
}
```

### 2. Image Upload

```jsx
import imageService from '@/services/imageService';

async function uploadImage(base64Image, x, y, width, height) {
  try {
    const response = await imageService.uploadBase64Image(
      base64Image, 
      x, 
      y, 
      width, 
      height
    );
    console.log('Image uploaded:', response.data);
  } catch (error) {
    console.error('Upload failed:', error);
  }
}
```

### 3. Admin Operations

```jsx
import adminService from '@/services/adminService';

async function updateGridConfig() {
  try {
    const response = await adminService.updateGridConfig(150, 150, 15);
    console.log('Grid updated:', response);
  } catch (error) {
    console.error('Update failed:', error);
  }
}
```

### 4. Create Order

```jsx
import orderService from '@/services/orderService';

async function createOrder(blocks, amount, x, y, width, height, imageId) {
  try {
    const response = await orderService.createOrder(
      blocks,
      amount,
      x,
      y,
      width,
      height,
      imageId
    );
    console.log('Order created:', response);
  } catch (error) {
    console.error('Order failed:', error);
  }
}
```

## 🔐 Authentication Flow

1. User สมัครสมาชิก/เข้าสู่ระบบ
2. Backend ส่ง JWT token กลับมา
3. Token ถูกเก็บใน localStorage (`bukbok_token`)
4. ทุก API request จะแนบ token ใน Authorization header
5. Backend ตรวจสอบ token และอนุญาตให้เข้าถึง protected routes

## 📊 Database Tables

- `users` - ข้อมูลผู้ใช้
- `placed_images` - รูปภาพที่วางบนบอร์ด
- `orders` - ประวัติการสั่งซื้อ
- `grid_config` - การตั้งค่าขนาดบอร์ดและราคา
- `payment_settings` - การตั้งค่า PromptPay

## 🎯 Next Steps

### ต้องทำต่อ:

1. **อัพเดทหน้า Admin** ให้เรียกใช้ API จริง:
   - GridConfig.jsx
   - ImageManagement.jsx
   - OrderHistory.jsx
   - PaymentSettings.jsx

2. **อัพเดทหน้า Home** ให้เรียกใช้ API:
   - โหลดรูปภาพจาก API
   - อัพโหลดรูปผ่าน API
   - สร้าง order ผ่าน API

3. **อัพเดทหน้า Login/SignUp** ให้ใช้ AuthContext ที่แก้ไขแล้ว

4. **สร้าง Admin User** ในฐานข้อมูล:
```sql
-- หลังจาก register แล้ว
UPDATE users SET is_admin = TRUE WHERE email = 'admin@example.com';
```

## ⚠️ หมายเหตุ

- JWT Token มีอายุ 7 วัน
- รูปภาพจะอัพโหลดไปที่ Cloudinary โดยอัตโนมัติ
- ทุก API response มีรูปแบบ:
  ```json
  {
    "success": true,
    "message": "...",
    "data": { ... }
  }
  ```

## 🐛 Troubleshooting

### Backend ไม่เชื่อมต่อ Frontend
- ตรวจสอบว่า Backend รันอยู่ที่ port 5001
- ตรวจสอบ CORS settings
- ตรวจสอบ `.env.local` ใน Frontend

### Image Upload ล้มเหลว
- ตรวจสอบว่า login แล้ว (มี token)
- ตรวจสอบขนาดไฟล์ (max 10MB)
- ตรวจสอบ Cloudinary credentials

### Database Error
- ตรวจสอบว่า MySQL server รันอยู่
- ตรวจสอบว่า database `bukbok_db` ถูกสร้างแล้ว
- รัน `node setup-db.js` ใหม่ถ้าจำเป็น

