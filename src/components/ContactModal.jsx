
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Mail, Facebook, MessageCircle, ArrowUpRight } from 'lucide-react';

const ContactModal = ({ open, onOpenChange }) => {
  const handleEmailClick = () => {
    window.location.href = 'mailto:contact@bukbok.com';
  };

  const handleFacebookClick = () => {
    // แก้ URL นี้เป็น Facebook Page จริงของคุณ
    window.open('https://www.facebook.com/bukbok.official', '_blank');
  };

  const handleLineClick = () => {
    // แก้ URL นี้เป็น Line Official Account จริงของคุณ
    // ตัวอย่าง: https://line.me/R/ti/p/@bukbok
    window.open('https://line.me/R/ti/p/@bukbok', '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-700/50 text-white max-w-lg shadow-2xl">
        {/* Header with gradient accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
        
        <DialogHeader className="space-y-3 pb-2">
          <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            ติดต่อเรา
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-base">
            เลือกช่องทางที่สะดวกสำหรับคุณ เราพร้อมให้บริการ
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-6">
          {/* Email Button */}
          <button
            onClick={handleEmailClick}
            className="group relative w-full overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-5 transition-all duration-300 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30">
                <Mail className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-lg text-white mb-0.5">อีเมล</div>
                <div className="text-sm text-slate-400 group-hover:text-blue-300 transition-colors">
                  contact@bukbok.com
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-400" />
            </div>
          </button>

          {/* Facebook Button */}
          <button
            onClick={handleFacebookClick}
            className="group relative w-full overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-5 transition-all duration-300 hover:border-blue-400/50 hover:shadow-lg hover:shadow-blue-400/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 via-blue-600/5 to-blue-600/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#1877F2] to-[#0C63D4] shadow-lg shadow-blue-600/30">
                <Facebook className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-lg text-white mb-0.5">Facebook Page</div>
                <div className="text-sm text-slate-400 group-hover:text-blue-300 transition-colors">
                  @bukbok.official
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-400" />
            </div>
          </button>

          {/* LINE Button */}
          <button
            onClick={handleLineClick}
            className="group relative w-full overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-5 transition-all duration-300 hover:border-green-500/50 hover:shadow-lg hover:shadow-green-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/5 to-green-500/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#06C755] to-[#05B04A] shadow-lg shadow-green-500/30">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-lg text-white mb-0.5">Line Official</div>
                <div className="text-sm text-slate-400 group-hover:text-green-300 transition-colors">
                  @bukbok
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-green-400" />
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="relative mt-2 pt-5 border-t border-slate-700/50">
          <div className="flex items-center justify-center gap-2 text-sm">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
            <p className="text-slate-400">
              เราจะตอบกลับภายใน <span className="text-white font-semibold">24-48 ชั่วโมง</span>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ContactModal;
