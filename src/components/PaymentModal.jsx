import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { QrCode, AlertCircle, Loader2, Upload, X, CheckCircle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { QRCodeSVG } from 'qrcode.react';
import generatePayload from 'promptpay-qr';
import adminService from '@/services/adminService';

const PaymentModal = ({ amount, open, onOpenChange, termsAccepted, onTermsChange, onShowTerms, onPaymentComplete }) => {
  const [promptPayId, setPromptPayId] = useState('');
  const [loading, setLoading] = useState(false);
  const [qrPayload, setQrPayload] = useState('');
  const [paymentSlip, setPaymentSlip] = useState(null);
  const [slipPreview, setSlipPreview] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      loadPaymentSettings();
    }
  }, [open, amount]);

  const loadPaymentSettings = async () => {
    try {
      setLoading(true);
      const response = await adminService.getPaymentSettings();
      
      if (response.success && response.data.promptpayId) {
        const ppId = response.data.promptpayId;
        setPromptPayId(ppId);
        
        // Generate QR Code payload
        const payload = generatePayload(ppId, { amount: parseFloat(amount) });
        setQrPayload(payload);
      } else {
        // Fallback if no PromptPay ID set
        setPromptPayId('');
        setQrPayload('');
      }
    } catch (error) {
      console.error('Load payment settings error:', error);
      setPromptPayId('');
      setQrPayload('');
    } finally {
      setLoading(false);
    }
  };

  const handleSlipUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "❌ ไฟล์ไม่ถูกต้อง",
        description: "กรุณาอัพโหลดไฟล์รูปภาพเท่านั้น",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "❌ ไฟล์ใหญ่เกินไป",
        description: "กรุณาอัพโหลดไฟล์ขนาดไม่เกิน 5MB",
        variant: "destructive"
      });
      return;
    }

    setPaymentSlip(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setSlipPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSlip = () => {
    setPaymentSlip(null);
    setSlipPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePayment = () => {
    // Validate payment slip
    if (!paymentSlip) {
      toast({
        title: "❌ กรุณาอัพโหลดสลิปโอนเงิน",
        description: "โปรดแนบหลักฐานการโอนเงินก่อนยืนยัน",
        variant: "destructive"
      });
      return;
    }

    // Call payment complete callback with payment slip
    if (onPaymentComplete) {
      onPaymentComplete(paymentSlip);
    }
    
    // Show success toast
    toast({
      title: "✅ ส่งคำสั่งซื้อสำเร็จ!",
      description: "รอแอดมินตรวจสอบและอนุมัติคำสั่งซื้อของคุณ"
    });
    
    // Reset states
    setPaymentSlip(null);
    setSlipPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    // Close modal
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">ชำระเงิน</DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            สแกน QR Code เพื่อชำระเงินผ่านพร้อมเพย์
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3">
          {/* Amount */}
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-2 border-blue-500/30 rounded-lg p-4 text-center">
            <div className="text-xs text-slate-400 mb-1 font-medium">ยอดรวมทั้งหมด</div>
            <div className="text-3xl font-bold text-white">
              {amount.toLocaleString()} <span className="text-blue-400">฿</span>
            </div>
          </div>

          {/* QR Code */}
          <div className="bg-white rounded-lg p-4 flex items-center justify-center border-2 border-slate-700">
            {loading ? (
              <div className="text-center py-8">
                <Loader2 className="h-10 w-10 mx-auto text-slate-600 animate-spin mb-3" />
                <p className="text-slate-600 text-xs">กำลังโหลด...</p>
              </div>
            ) : qrPayload ? (
              <div className="text-center">
                <QRCodeSVG 
                  value={qrPayload} 
                  size={200}
                  level="H"
                  includeMargin={true}
                  className="mx-auto"
                />
                <p className="text-slate-700 text-sm font-semibold mt-3">QR Code พร้อมเพย์</p>
                <p className="text-slate-600 text-xs mt-1">จำนวน: {amount.toLocaleString()} บาท</p>
                <p className="text-slate-500 text-xs mt-1 font-mono">
                  {promptPayId.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}
                </p>
              </div>
            ) : (
              <div className="text-center py-6">
                <QrCode className="h-24 w-24 mx-auto text-slate-400 mb-3" />
                <p className="text-slate-700 text-sm font-semibold">ยังไม่ได้ตั้งค่า QR Code</p>
                <p className="text-slate-600 text-xs mt-1">
                  กรุณาตั้งค่าหมายเลข PromptPay ในหน้า Admin
                </p>
              </div>
            )}
          </div>

          {/* Upload Payment Slip */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Upload className="h-4 w-4" />
              อัพโหลดหลักฐานการโอนเงิน (สลิป) *
            </Label>
            
            {!slipPreview ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-slate-800/50 transition-all"
              >
                <Upload className="h-8 w-8 mx-auto text-slate-400 mb-2" />
                <p className="text-sm text-slate-300 mb-1">คลิกเพื่ือเลือกไฟล์</p>
                <p className="text-xs text-slate-500">รองรับไฟล์ JPG, PNG (ขนาดไม่เกิน 5MB)</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleSlipUpload}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="relative border-2 border-green-500/50 rounded-lg p-3 bg-slate-800/50">
                <div className="flex items-start gap-3">
                  <div className="relative w-20 h-20 flex-shrink-0 rounded overflow-hidden border-2 border-slate-600">
                    <img 
                      src={slipPreview} 
                      alt="Payment slip preview" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                      <p className="text-sm font-semibold text-green-400">อัพโหลดสลิปสำเร็จ</p>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{paymentSlip?.name}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      ขนาด: {(paymentSlip?.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    onClick={handleRemoveSlip}
                    className="flex-shrink-0 p-1.5 rounded-full hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                    title="ลบสลิป"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Terms & Conditions */}
          <div className="space-y-2">
            <div className="flex items-start space-x-2 p-3 bg-yellow-500/10 border border-yellow-500/40 rounded-lg">
              <AlertCircle className="h-4 w-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-yellow-100">
                กรุณาอ่านและยอมรับข้อกำหนดก่อนชำระเงิน
              </div>
            </div>

            <div className="flex items-center space-x-2 p-2 bg-slate-800/50 rounded-lg border border-slate-700">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={onTermsChange}
              />
              <Label
                htmlFor="terms"
                className="text-xs text-slate-200 cursor-pointer"
              >
                ฉันยอมรับ{' '}
                <button
                  onClick={onShowTerms}
                  className="text-blue-400 hover:text-blue-300 underline"
                >
                  ข้อกำหนดและเงื่อนไข
                </button>
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="bg-slate-800 border-slate-600 hover:bg-slate-700 text-white text-sm"
          >
            ยกเลิก
          </Button>
          <Button
            onClick={handlePayment}
            disabled={!termsAccepted || !paymentSlip}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ยืนยันการชำระเงิน
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
