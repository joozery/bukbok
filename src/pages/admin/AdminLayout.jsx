import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutGrid, Image, ShoppingBag, Settings, LogOut, Home, 
  Bell, User, Search, Users, Shield, CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/components/ui/use-toast';
import longlogoblack from '@/assets/longlogoblack.png';

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    localStorage.removeItem('is_admin');
    toast({
      title: "ออกจากระบบสำเร็จ",
      description: "กลับสู่หน้าแรก",
    });
    navigate('/');
  };

  const menuItems = [
    {
      title: 'คำสั่งซื้อพื้นที่',
      icon: ShoppingBag,
      path: '/admin/orders',
    },
    {
      title: 'จัดการรูปภาพ',
      icon: Image,
      path: '/admin/images',
    },
    {
      title: 'ตั้งค่าบอร์ด',
      icon: LayoutGrid,
      path: '/admin/grid-config',
    },
    {
      title: 'จัดการผู้ใช้งาน',
      icon: Users,
      path: '/admin/users',
    },
    {
      title: 'จัดการ Admin',
      icon: Shield,
      path: '/admin/admins',
    },
    {
      title: 'ตั้งค่าการชำระเงิน',
      icon: Settings,
      path: '/admin/payment',
    },
  ];

  const currentPage = menuItems.find(item => item.path === location.pathname);
  const pageTitle = currentPage?.title || 'Admin Panel';

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Enhanced Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-200 flex flex-col shadow-sm">
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-100 bg-gradient-to-br from-blue-50 via-purple-50 to-white">
          <Link to="/" className="block group">
            {/* Logo Container */}
            <div className="bg-white rounded-xl p-4 mb-3 border border-blue-100 shadow-sm group-hover:shadow-md group-hover:border-blue-200 transition-all">
              <img 
                src={longlogoblack} 
                alt="BUKBOK Logo" 
                className="h-10 w-full object-contain" 
              />
            </div>
            {/* Title */}
            <div className="text-center">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Admin Panel
              </div>
              <div className="text-sm font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Management System
              </div>
            </div>
          </Link>
        </div>

        {/* Quick Info Card */}
        <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-br from-blue-50/50 to-purple-50/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-sm">
              <User className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">
                {user?.name || 'Admin'}
              </div>
              <div className="text-xs text-gray-500">ผู้ดูแลระบบ</div>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <ScrollArea className="flex-1 py-4">
          <div className="px-3">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-3">
              เมนูหลัก
            </div>
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link key={item.path} to={item.path}>
                    <div
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md shadow-blue-200'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                      <span className="flex-1">{item.title}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </ScrollArea>

        {/* Bottom Actions - Enhanced */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 space-y-2">
          <Button
            onClick={() => navigate('/')}
            variant="ghost"
            size="sm"
            className="w-full justify-start text-gray-600 hover:text-gray-900 hover:bg-white"
          >
            <Home className="h-4 w-4 mr-2" />
            กลับหน้าแรก
          </Button>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 mr-2" />
            ออกจากระบบ
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{pageTitle}</h1>
            <p className="text-xs text-gray-500 mt-0.5">จัดการและควบคุมระบบ Bukbok Board</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg w-64">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="ค้นหา..."
                className="bg-transparent text-sm text-gray-700 outline-none w-full placeholder-gray-400"
              />
            </div>

            {/* Notification */}
            <button className="relative p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <Bell className="h-5 w-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full"></span>
            </button>

            {/* Divider */}
            <div className="h-6 w-px bg-gray-200"></div>

            {/* User Mini */}
            <div className="hidden sm:flex items-center gap-2 text-right">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  {user?.name || 'Admin'}
                </div>
                <div className="text-xs text-gray-500">Online</div>
              </div>
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
