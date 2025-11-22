# 🛡️ Admin Login Guide

## 📋 ภาพรวม

หน้า Admin Login ได้รับการอัพเดทให้เชื่อมต่อกับ Backend API แล้ว

## ✨ Features

- ✅ เชื่อมต่อ Backend API จริง
- ✅ ตรวจสอบสิทธิ์ Admin อัตโนมัติ
- ✅ JWT Authentication
- ✅ Loading state และ error handling
- ✅ UI/UX ที่สวยงามและใช้งานง่าย

## 🚀 วิธีสร้าง Admin User

### วิธีที่ 1: ใช้ Script (แนะนำ)

```bash
cd backend
npm run create-admin
```

จากนั้นกรอกข้อมูล:
- Email
- Password
- Name (optional)

### วิธีที่ 2: Register ปกติแล้วอัพเดทใน Database

#### Step 1: Register ผ่าน API
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@bukbok.com",
    "password": "yourpassword123",
    "name": "Admin User"
  }'
```

#### Step 2: อัพเดทให้เป็น Admin
```sql
UPDATE users SET is_admin = TRUE WHERE email = 'admin@bukbok.com';
```

หรือใช้ MySQL command:
```bash
mysql -h 145.223.21.117 -u debian-sys-maint -p bukbok_db -e "UPDATE users SET is_admin = TRUE WHERE email = 'admin@bukbok.com';"
```

### วิธีที่ 3: ใช้ MySQL Client

```bash
mysql -h 145.223.21.117 -u debian-sys-maint -p
```

จากนั้น:
```sql
USE bukbok_db;

-- สร้าง admin user ใหม่
INSERT INTO users (email, password, name, is_admin) 
VALUES ('admin@bukbok.com', '$2a$10$hashed_password_here', 'Admin User', TRUE);

-- หรือ อัพเดท user ที่มีอยู่
UPDATE users SET is_admin = TRUE WHERE email = 'admin@bukbok.com';

-- ตรวจสอบ
SELECT id, email, name, is_admin FROM users WHERE is_admin = TRUE;
```

## 🔐 การเข้าสู่ระบบ

1. ไปที่ `http://localhost:3001/admin/login`
2. กรอก Email และ Password
3. กดปุ่ม "เข้าสู่ระบบ Admin"
4. ถ้าสำเร็จจะพาไปที่ Admin Panel (`/admin/grid-config`)

## 🧪 ทดสอบ Admin Login

### ทดสอบผ่าน API โดยตรง

```bash
# Login
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@bukbok.com",
    "password": "yourpassword123"
  }'
```

Response ที่ควรได้:
```json
{
  "success": true,
  "message": "เข้าสู่ระบบสำเร็จ",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "admin@bukbok.com",
      "name": "Admin User",
      "isAdmin": true
    }
  }
}
```

## 📝 การทำงาน

1. **กรอก Email & Password** → Frontend
2. **ส่งข้อมูลไป Backend** → API `/api/auth/login`
3. **Backend ตรวจสอบ**:
   - Email มีอยู่ในระบบไหม?
   - Password ถูกต้องไหม?
   - เป็น Admin ไหม?
4. **Backend ส่ง JWT Token กลับมา**
5. **Frontend เก็บ Token** → localStorage
6. **ตรวจสอบสิทธิ์ Admin** → ถ้าไม่ใช่ admin จะไม่ให้เข้า
7. **Redirect ไป Admin Panel**

## 🔒 Security Features

- ✅ Password ถูก hash ด้วย bcrypt
- ✅ JWT Token มีอายุ 7 วัน
- ✅ Token ถูกส่งใน Authorization header
- ✅ ตรวจสอบสิทธิ์ Admin ทั้ง Frontend และ Backend
- ✅ Auto logout เมื่อ token หมดอายุ

## 🐛 Troubleshooting

### ❌ "ไม่มีสิทธิ์เข้าถึง - บัญชีนี้ไม่มีสิทธิ์ Admin"

**สาเหตุ:** User ที่ login ไม่ได้ตั้งค่าเป็น Admin ในฐานข้อมูล

**แก้ไข:**
```sql
UPDATE users SET is_admin = TRUE WHERE email = 'your-email@example.com';
```

### ❌ "อีเมลหรือรหัสผ่านไม่ถูกต้อง"

**สาเหตุ:** 
- Email หรือ Password ผิด
- User ไม่มีในระบบ

**แก้ไข:** 
- ตรวจสอบข้อมูลที่กรอก
- Register account ใหม่

### ❌ Backend API ไม่ตอบสนอง

**สาเหตุ:** Backend Server ไม่รัน

**แก้ไข:**
```bash
cd backend
npm run dev
```

### ❌ "Network Error" หรือ "Failed to fetch"

**สาเหตุ:** 
- Backend ไม่รัน
- URL ผิด
- CORS issue

**แก้ไข:**
1. ตรวจสอบว่า Backend รันที่ http://localhost:5001
2. ตรวจสอบ `.env.local`:
   ```
   VITE_API_URL=http://localhost:5001/api
   ```
3. Restart Frontend

## 📊 ตรวจสอบ Admin Users

```sql
-- ดู admin ทั้งหมด
SELECT id, email, name, is_admin, created_at 
FROM users 
WHERE is_admin = TRUE;

-- นับจำนวน admin
SELECT COUNT(*) as admin_count 
FROM users 
WHERE is_admin = TRUE;

-- ดู user ทั้งหมด
SELECT id, email, name, is_admin, created_at 
FROM users 
ORDER BY created_at DESC;
```

## 🎯 Next Steps

หลังจาก login สำเร็จแล้ว คุณสามารถ:

1. ✅ เข้าถึง Admin Panel
2. ✅ จัดการ Grid Configuration
3. ✅ ดูและจัดการรูปภาพ
4. ✅ ดูประวัติการสั่งซื้อ
5. ✅ ตั้งค่าการชำระเงิน
6. ✅ จัดการผู้ใช้งาน
7. ✅ จัดการ Admin อื่นๆ

## 💡 Tips

- **Default Email:** ไม่มี default admin (ต้องสร้างเอง)
- **Password Requirements:** ไม่จำกัด (แต่แนะนำให้ใช้รหัสผ่านที่แข็งแรง)
- **Token Expiry:** 7 วัน (ตั้งค่าใน `backend/src/config/config.js`)
- **Multiple Admins:** สามารถมีได้หลายคน

## 📞 Support

หากพบปัญหาหรือต้องการความช่วยเหลือ:
1. ตรวจสอบ Console log ใน Browser (F12)
2. ตรวจสอบ Backend logs
3. ตรวจสอบ Database

