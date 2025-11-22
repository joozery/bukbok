import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Save, DollarSign, QrCode, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import adminService from '@/services/adminService';
import { QRCodeSVG } from 'qrcode.react';
import generatePayload from 'promptpay-qr';

const PaymentSettings = () => {
  const [promptPayNumber, setPromptPayNumber] = useState('');
  const [pricePerBlock, setPricePerBlock] = useState(10);
  const [hasChanges, setHasChanges] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Load payment settings
      const paymentResponse = await adminService.getPaymentSettings();
      if (paymentResponse.success) {
        setPromptPayNumber(paymentResponse.data.promptpayId || '');
      }

      // Load price per block from grid config
      const gridResponse = await adminService.getGridConfig();
      if (gridResponse.success) {
        setPricePerBlock(gridResponse.data.pricePerBlock || 10);
      }
    } catch (error) {
      console.error('Load settings error:', error);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดการตั้งค่าได้",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      // Save payment settings
      const paymentResponse = await adminService.updatePaymentSettings(promptPayNumber.trim());
      
      // Save price per block (update grid config)
      const gridResponse = await adminService.getGridConfig();
      if (gridResponse.success) {
        await adminService.updateGridConfig(
          gridResponse.data.gridWidth,
          gridResponse.data.gridHeight,
          parseFloat(pricePerBlock)
        );
      }

      if (paymentResponse.success) {
        setHasChanges(false);
        toast({
          title: "✅ บันทึกสำเร็จ!",
          description: "ตั้งค่าการชำระเงินถูกอัปเดตแล้ว",
        });
      }
    } catch (error) {
      console.error('Save settings error:', error);
      toast({
        title: "ไม่สามารถบันทึกได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field === 'promptPay') {
      setPromptPayNumber(value);
    } else if (field === 'price') {
      setPricePerBlock(value);
    }
    setHasChanges(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2 text-gray-500">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>กำลังโหลด...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">ตั้งค่าการชำระเงิน</h2>
        <p className="text-sm text-gray-600 mt-1">กำหนดหมายเลข PromptPay และราคาต่อบล็อก</p>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-blue-900 mb-1">ℹ️ ข้อมูล Phase 1</h3>
            <p className="text-sm text-blue-800 leading-relaxed">
              ขณะนี้ระบบยังไม่ได้เชื่อมต่อกับ Payment Gateway หรือ API ธนาคาร
              ผู้ใช้จะทำการสแกน QR Code และกดยืนยันการชำระเงินด้วยตนเอง
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* PromptPay Settings */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
            <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <QrCode className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">PromptPay</h3>
              <p className="text-sm text-gray-600">หมายเลขพร้อมเพย์</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="promptPayNumber" className="text-sm font-medium text-gray-700">
                หมายเลข PromptPay
              </Label>
              <input
                id="promptPayNumber"
                type="text"
                value={promptPayNumber}
                onChange={(e) => handleInputChange('promptPay', e.target.value)}
                placeholder="เช่น 0812345678 หรือ 1234567890123"
                className="mt-2 w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-500 mt-2">
                รองรับเลขบัตรประชาชน 13 หลัก หรือเบอร์โทรศัพท์ 10 หลัก
              </p>
            </div>

            {promptPayNumber && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-3 font-medium">ตัวอย่าง QR Code</div>
                <div className="flex items-center justify-center bg-white rounded-lg p-6 border-2 border-gray-200">
                  <div className="text-center">
                    {/* Generate real QR Code */}
                    <QRCodeSVG 
                      value={generatePayload(promptPayNumber, { amount: 1 })} 
                      size={180}
                      level="H"
                      includeMargin={true}
                      className="mx-auto"
                    />
                    <p className="text-sm text-gray-700 font-semibold mt-3">QR Code พร้อมเพย์</p>
                    <p className="text-xs text-gray-600 font-mono mt-1">
                      {promptPayNumber.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">ตัวอย่าง: 1 บาท</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pricing Settings */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
            <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">ราคา</h3>
              <p className="text-sm text-gray-600">กำหนดราคาต่อบล็อก</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="pricePerBlock" className="text-sm font-medium text-gray-700">
                ราคาต่อ 1 บล็อก (บาท)
              </Label>
              <div className="relative mt-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 font-semibold">
                  ฿
                </span>
                <input
                  id="pricePerBlock"
                  type="number"
                  value={pricePerBlock}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  min="1"
                  step="0.1"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">
                แนะนำ: 5-50 บาท/บล็อก
              </p>
            </div>

            <div>
              <div className="text-sm font-medium text-gray-700 mb-3">ตัวอย่างการคำนวณ</div>
              <div className="space-y-2">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex justify-between items-center">
                  <span className="text-sm text-gray-700">1 × 1 บล็อก</span>
                  <span className="text-sm font-semibold text-green-600">฿{pricePerBlock}</span>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex justify-between items-center">
                  <span className="text-sm text-gray-700">5 × 5 บล็อก (25 ช่อง)</span>
                  <span className="text-sm font-semibold text-green-600">฿{(pricePerBlock * 25).toLocaleString()}</span>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex justify-between items-center">
                  <span className="text-sm text-gray-700">10 × 10 บล็อก (100 ช่อง)</span>
                  <span className="text-sm font-semibold text-green-600">฿{(pricePerBlock * 100).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Future Scope */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex gap-3">
          <div>
            <h3 className="text-sm font-semibold text-purple-900 mb-2">🚀 Future Scope - การต่อยอด</h3>
            <ul className="text-sm text-purple-800 leading-relaxed space-y-1 ml-4">
              <li>• เชื่อมต่อ Payment Gateway (Stripe, 2C2P, Omise)</li>
              <li>• เชื่อมต่อ API ธนาคารเพื่อตรวจสอบการชำระเงินแบบ Real-time</li>
              <li>• Webhook สำหรับยืนยันการชำระเงินอัตโนมัติ</li>
              <li>• ระบบคืนเงิน (Refund) สำหรับกรณีพิเศษ</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={!hasChanges || saving}
          className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              กำลังบันทึก...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              บันทึกการตั้งค่า
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default PaymentSettings;
