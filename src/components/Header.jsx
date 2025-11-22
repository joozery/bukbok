import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Menu, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import longlogo from '@/assets/longlogo.png';

const Header = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast({
      title: "ออกจากระบบสำเร็จ",
      description: "แล้วพบกันใหม่!",
    });
    navigate('/');
  };

  return (
    <header className="h-16 bg-[#0B0E14] border-b border-slate-800 flex items-center justify-between px-4 z-50">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden text-slate-400">
          <Menu className="h-6 w-6" />
        </Button>
        <Link to="/" className="flex items-center gap-2">
          <img src={longlogo} alt="BUKBOK Logo" className="h-8 object-contain" />
        </Link>
      </div>

      <div className="flex-1 max-w-xl mx-4 hidden md:block">
        {/* Placeholder for center content or just empty space as per reference */}
      </div>

      <div className="flex items-center gap-3">
        {isAuthenticated ? (
          <>
            <div className="flex items-center gap-2 cursor-pointer hover:bg-slate-800 p-1 rounded-full pr-3 transition-colors" 
                 onClick={() => toast({ title: "โปรไฟล์", description: "ฟีเจอร์โปรไฟล์กำลังพัฒนา" })}>
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-medium text-slate-300 hidden lg:block">
                {user?.name || user?.email?.split('@')[0] || 'ผู้ใช้'}
              </span>
            </div>

            <Button 
              variant="ghost"
              size="icon"
              className="text-slate-400 hover:text-white hover:bg-slate-800"
              onClick={handleLogout}
              title="ออกจากระบบ"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </>
        ) : (
          <>
            <Button 
              variant="ghost" 
              className="text-slate-300 hover:text-white hover:bg-slate-800 hidden sm:flex"
              onClick={() => navigate('/login')}
            >
              เข้าสู่ระบบ
            </Button>

            <Button 
              className="bg-slate-900 text-white hover:bg-slate-800 border border-slate-600 rounded-full font-medium hidden sm:flex"
              onClick={() => navigate('/signup')}
            >
              สมัครสมาชิก
            </Button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
