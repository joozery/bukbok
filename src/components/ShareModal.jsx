
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Copy, Facebook, MessageCircle, Check, ArrowUpRight } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const ShareModal = ({ open, onOpenChange }) => {
  const [copied, setCopied] = React.useState(false);
  const shareUrl = window.location.href;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: "คัดลอกลิงก์สำเร็จ!",
        description: "ลิงก์ถูกคัดลอกไปยังคลิปบอร์ดแล้ว"
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "ไม่สามารถคัดลอกได้",
        description: "กรุณาลองใหม่อีกครั้ง",
        variant: "destructive"
      });
    }
  };

  const handleFacebookShare = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(facebookUrl, '_blank', 'width=600,height=400');
  };

  const handleLineShare = () => {
    const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}`;
    window.open(lineUrl, '_blank', 'width=600,height=400');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-700/50 text-white max-w-lg shadow-2xl">
        {/* Header with gradient accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
        
        <DialogHeader className="space-y-3 pb-2">
          <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            แชร์ Bukbok Board
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-base">
            แชร์หน้านี้ให้เพื่อนๆ ของคุณ
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-6">
          {/* Copy Link Button */}
          <button
            onClick={handleCopyLink}
            className="group relative w-full overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-5 transition-all duration-300 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative flex items-center gap-4">
              <div className={`flex h-14 w-14 items-center justify-center rounded-xl shadow-lg transition-all duration-300 ${
                copied 
                  ? 'bg-gradient-to-br from-green-500 to-green-600 shadow-green-500/30' 
                  : 'bg-gradient-to-br from-purple-500 to-purple-600 shadow-purple-500/30'
              }`}>
                {copied ? (
                  <Check className="h-6 w-6 text-white" />
                ) : (
                  <Copy className="h-6 w-6 text-white" />
                )}
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-lg text-white mb-0.5">
                  {copied ? 'คัดลอกแล้ว!' : 'คัดลอกลิงก์'}
                </div>
                <div className="text-sm text-slate-400 truncate group-hover:text-purple-300 transition-colors">
                  {shareUrl}
                </div>
              </div>
              {!copied && (
                <ArrowUpRight className="h-5 w-5 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-purple-400" />
              )}
            </div>
          </button>

          {/* Facebook Button */}
          <button
            onClick={handleFacebookShare}
            className="group relative w-full overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-5 transition-all duration-300 hover:border-blue-400/50 hover:shadow-lg hover:shadow-blue-400/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 via-blue-600/5 to-blue-600/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#1877F2] to-[#0C63D4] shadow-lg shadow-blue-600/30">
                <Facebook className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-lg text-white mb-0.5">แชร์บน Facebook</div>
                <div className="text-sm text-slate-400 group-hover:text-blue-300 transition-colors">
                  แชร์ให้เพื่อนๆ ของคุณ
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-400" />
            </div>
          </button>

          {/* LINE Button */}
          <button
            onClick={handleLineShare}
            className="group relative w-full overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-5 transition-all duration-300 hover:border-green-500/50 hover:shadow-lg hover:shadow-green-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/5 to-green-500/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#06C755] to-[#05B04A] shadow-lg shadow-green-500/30">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-lg text-white mb-0.5">แชร์บน Line</div>
                <div className="text-sm text-slate-400 group-hover:text-green-300 transition-colors">
                  ส่งให้เพื่อนใน Line
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-green-400" />
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="relative mt-2 pt-5 border-t border-slate-700/50">
          <div className="flex items-center justify-center gap-2 text-sm">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></div>
            <p className="text-slate-400">
              แชร์และเชิญเพื่อนๆ มาร่วมสนุกกับ <span className="text-white font-semibold">Bukbok Board</span>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareModal;
