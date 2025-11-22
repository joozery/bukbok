import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Mail, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import Header from '@/components/Header';
import backgroundImage from '@/assets/vvva.avif';

const Login = () => {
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
    
    // Validation
    if (!email || !password) {
      toast({
        title: "กรุณากรอกข้อมูลให้ครบถ้วน",
        description: "โปรดกรอกอีเมลและรหัสผ่าน",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      
      // Call login function from AuthContext (which calls the API)
      await login(email, password);
      
      toast({
        title: "✅ เข้าสู่ระบบสำเร็จ!",
        description: "ยินดีต้อนรับกลับมา!",
      });

      // Reset form and redirect
      setEmail('');
      setPassword('');
      
      // Redirect to home page
      setTimeout(() => {
        navigate('/');
      }, 1000);
      
    } catch (error) {
      toast({
        title: "ไม่สามารถเข้าสู่ระบบได้",
        description: error.message || "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpClick = () => {
    navigate('/signup');
  };

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `url(${backgroundImage})`,
      }}
    >
      {/* Overlay สีเข้มเล็กน้อยเพื่อให้อ่านข้อความง่ายขึ้น */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
      
      <div className="relative z-10">
        <Header />
        
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4 py-8">
          <div className="w-full max-w-md">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-white hover:text-white hover:bg-white/20 mb-6 -ml-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700 rounded-lg p-6 space-y-6 shadow-2xl">
              <div>
                <h2 className="text-2xl font-bold mb-2 text-white">เข้าสู่ระบบ</h2>
                <p className="text-slate-400 text-sm">ยินดีต้อนรับกลับมาสู่ Bukbok Board</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-300">
                    อีเมล
                  </Label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="your@email.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-slate-300">
                    รหัสผ่าน
                  </Label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="กรอกรหัสผ่าน"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    className="text-sm text-blue-400 hover:text-blue-300 underline"
                    onClick={() => toast({ title: "ลืมรหัสผ่าน", description: "ฟีเจอร์นี้กำลังพัฒนา" })}
                  >
                    ลืมรหัสผ่าน?
                  </button>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-6 text-base"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      กำลังเข้าสู่ระบบ...
                    </>
                  ) : (
                    <>
                      <Mail className="h-5 w-5 mr-2" />
                      เข้าสู่ระบบ
                    </>
                  )}
                </Button>
              </form>

              <div className="text-center pt-4">
                <p className="text-slate-400 text-sm">
                  ยังไม่มีบัญชี?{' '}
                  <button
                    onClick={handleSignUpClick}
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    สมัครสมาชิก
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

