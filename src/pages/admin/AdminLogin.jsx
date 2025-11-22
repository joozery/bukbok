import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Lock, Mail, ArrowLeft, Shield, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import authService from '@/services/authService';
import backgroundImage from '@/assets/vvva.avif';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "กรุณากรอกข้อมูลให้ครบถ้วน",
        description: "โปรดกรอกอีเมลและรหัสผ่าน",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      // Login through auth service
      const user = await login(email, password);
      
      // Check if user is admin
      if (!user.isAdmin) {
        authService.logout();
        toast({
          title: "ไม่มีสิทธิ์เข้าถึง",
          description: "บัญชีนี้ไม่มีสิทธิ์ Admin",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      toast({
        title: "✅ เข้าสู่ระบบสำเร็จ!",
        description: "ยินดีต้อนรับสู่ Admin Panel",
      });
      
      // Navigate to admin panel
      setTimeout(() => {
        navigate('/admin/grid-config');
      }, 100);

    } catch (error) {
      console.error('Admin login error:', error);
      toast({
        title: "ไม่สามารถเข้าสู่ระบบได้",
        description: error.message || "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
        variant: "destructive"
      });
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen relative"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60"></div>
      
      <div className="relative z-10 flex flex-col min-h-screen">
        <div className="flex items-center justify-center flex-1 px-4 py-8">
          <div className="w-full max-w-md">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-white hover:text-white hover:bg-white/20 mb-6 -ml-2"
              disabled={loading}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              กลับหน้าหลัก
            </Button>

            <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl p-8 space-y-6 shadow-2xl">
              <div className="flex flex-col items-center text-center">
                <div className="relative flex items-center justify-center h-24 w-24 rounded-full bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-100 shadow-lg mb-4">
                  <Shield className="h-16 w-16 text-blue-600 drop-shadow-md" />
                  <div className="absolute inset-0 rounded-full animate-pulse-slow bg-blue-500 opacity-10" />
                </div>
                <h2 className="text-3xl font-bold mb-2 text-gray-900">เข้าสู่ระบบ Admin</h2>
                <p className="text-gray-600 text-base">จัดการและควบคุมระบบ Bukbok Board</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700 font-medium flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    อีเมล
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="admin@bukbok.com"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-gray-700 font-medium flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    รหัสผ่าน
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="••••••••"
                    disabled={loading}
                    autoComplete="current-password"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-6 text-lg rounded-lg shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      กำลังเข้าสู่ระบบ...
                    </>
                  ) : (
                    <>
                      <Shield className="h-5 w-5 mr-2" />
                      เข้าสู่ระบบ Admin
                    </>
                  )}
                </Button>
              </form>

              <div className="text-center pt-4 space-y-3">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  <p className="font-medium">สำหรับผู้ดูแลระบบเท่านั้น</p>
                </div>
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                  <p className="font-medium">หมายเหตุ:</p>
                  <p className="mt-1">ต้องสร้างบัญชี Admin ในฐานข้อมูลก่อนเข้าสู่ระบบ</p>
                  <p className="text-xs mt-2">
                    <code className="bg-yellow-100 px-2 py-1 rounded">
                      UPDATE users SET is_admin = TRUE WHERE email = 'your-email'
                    </code>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

