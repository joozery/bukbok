import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Mail } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const SignUpModal = ({ open, onOpenChange }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');

  const handleBack = () => {
    onOpenChange(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!email || !password || !confirmPassword || !name) {
      toast({
        title: "กรุณากรอกข้อมูลให้ครบถ้วน",
        description: "โปรดกรอกข้อมูลทุกช่อง",
        variant: "destructive"
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "รหัสผ่านไม่ตรงกัน",
        description: "โปรดตรวจสอบรหัสผ่านอีกครั้ง",
        variant: "destructive"
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "รหัสผ่านสั้นเกินไป",
        description: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
        variant: "destructive"
      });
      return;
    }

    // Handle sign up logic here
    toast({
      title: "สมัครสมาชิกสำเร็จ!",
      description: "ยินดีต้อนรับสู่ Bukbok Board!",
    });

    // Reset form
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    onOpenChange(false);
  };

  const handleLogInClick = () => {
    onOpenChange(false);
    // You can add login modal trigger here later
    toast({
      title: "เข้าสู่ระบบ",
      description: "Login modal coming soon!",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md p-0">
        <div className="p-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="text-slate-400 hover:text-white mb-6 -ml-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">สมัครสมาชิก</h2>
              <p className="text-slate-400 text-sm">สร้างบัญชีใหม่เพื่อเริ่มต้นใช้งาน Bukbok Board</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-300">
                  ชื่อ
                </Label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="กรอกชื่อของคุณ"
                />
              </div>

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

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-slate-300">
                  ยืนยันรหัสผ่าน
                </Label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="ยืนยันรหัสผ่านอีกครั้ง"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-6 text-base"
              >
                <Mail className="h-5 w-5 mr-2" />
                สมัครสมาชิกด้วยอีเมล
              </Button>
            </form>

            <div className="text-center pt-4">
              <p className="text-slate-400 text-sm">
                มีบัญชีอยู่แล้ว?{' '}
                <button
                  onClick={handleLogInClick}
                  className="text-blue-400 hover:text-blue-300 underline"
                >
                  เข้าสู่ระบบ
                </button>
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SignUpModal;
