import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertCircle, Save, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import adminService from '@/services/adminService';

const GridConfig = () => {
  const [gridWidth, setGridWidth] = useState(306);
  const [gridHeight, setGridHeight] = useState(156);
  const [pricePerBlock, setPricePerBlock] = useState(10);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const response = await adminService.getGridConfig();
      
      if (response.success) {
        setGridWidth(response.data.gridWidth || 306);
        setGridHeight(response.data.gridHeight || 156);
        setPricePerBlock(response.data.pricePerBlock || 10);
      }
    } catch (error) {
      console.error('Load config error:', error);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดการตั้งค่าได้",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    setShowConfirmDialog(true);
  };

  const confirmSave = async () => {
    setSaving(true);

    try {
      const response = await adminService.updateGridConfig(
        parseInt(gridWidth),
        parseInt(gridHeight),
        parseFloat(pricePerBlock)
      );

      if (response.success) {
        setShowConfirmDialog(false);
        setHasChanges(false);
        
        toast({
          title: "✅ บันทึกสำเร็จ!",
          description: "ขนาด Grid ถูกอัปเดตแล้ว",
        });

        // Reload to apply changes
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (error) {
      console.error('Save config error:', error);
      toast({
        title: "ไม่สามารถบันทึกได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setGridWidth(306);
    setGridHeight(156);
    setHasChanges(true);
  };

  const handleInputChange = (type, value) => {
    const numValue = parseInt(value) || 0;
    if (type === 'width') {
      setGridWidth(numValue);
    } else {
      setGridHeight(numValue);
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
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ตั้งค่าขนาดบอร์ด
        </h1>
        <p className="text-gray-600">
          กำหนดจำนวนช่องแนวนอนและแนวตั้งของบอร์ด
        </p>
      </div>

      {/* Warning Box */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-5">
        <div className="flex gap-4">
          <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-semibold text-yellow-900">⚠️ คำเตือนสำคัญ</h3>
            <p className="text-sm text-yellow-800 leading-relaxed">
              การเปลี่ยนขนาด Grid จะทำให้<strong> รูปภาพทั้งหมดบนบอร์ดถูกลบ</strong>ออก
              และบอร์ดจะถูกรีเซ็ตกลับเป็นช่องว่าง กรุณาแน่ใจก่อนบันทึก
            </p>
          </div>
        </div>
      </div>

      {/* Configuration Form */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Width Input */}
          <div className="space-y-3">
            <Label htmlFor="gridWidth" className="text-gray-700 font-semibold">
              จำนวนช่องแนวนอน (Width)
            </Label>
            <input
              id="gridWidth"
              type="number"
              value={gridWidth}
              onChange={(e) => handleInputChange('width', e.target.value)}
              min="10"
              max="1000"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-sm text-gray-500">
              แนะนำ: 100-500 ช่อง
            </p>
          </div>

          {/* Height Input */}
          <div className="space-y-3">
            <Label htmlFor="gridHeight" className="text-gray-700 font-semibold">
              จำนวนช่องแนวตั้ง (Height)
            </Label>
            <input
              id="gridHeight"
              type="number"
              value={gridHeight}
              onChange={(e) => handleInputChange('height', e.target.value)}
              min="10"
              max="1000"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-sm text-gray-500">
              แนะนำ: 100-300 ช่อง
            </p>
          </div>
        </div>

        {/* Preview Stats */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">ข้อมูลบอร์ด</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-xs text-blue-600 mb-1 font-medium">ขนาดทั้งหมด</div>
              <div className="text-2xl font-bold text-blue-700">
                {gridWidth} × {gridHeight}
              </div>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="text-xs text-purple-600 mb-1 font-medium">จำนวนช่องทั้งหมด</div>
              <div className="text-2xl font-bold text-purple-700">
                {(gridWidth * gridHeight).toLocaleString()}
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="text-xs text-green-600 mb-1 font-medium">ขนาดจริง (px)</div>
              <div className="text-2xl font-bold text-green-700">
                {gridWidth * 20} × {gridHeight * 20}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleReset}
          variant="outline"
          className="bg-white border-gray-300 hover:bg-gray-50 text-gray-700"
          disabled={saving}
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          รีเซ็ตเป็นค่าเริ่มต้น
        </Button>
        <Button
          onClick={handleSave}
          disabled={!hasChanges || saving}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white disabled:opacity-50"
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

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="bg-white border border-gray-200 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-yellow-600" />
              ยืนยันการเปลี่ยนแปลง
            </DialogTitle>
            <DialogDescription className="text-gray-600 text-base">
              คุณแน่ใจหรือไม่ที่จะเปลี่ยนขนาด Grid?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
              <h4 className="font-semibold text-red-800 mb-2">ผลกระทบ:</h4>
              <ul className="space-y-1 text-sm text-red-700">
                <li>• รูปภาพทั้งหมดจะถูกลบออกจากบอร์ด</li>
                <li>• บอร์ดจะถูกรีเซ็ตเป็นช่องว่าง</li>
                <li>• ผู้ใช้จะเห็นบอร์ดใหม่ขนาด {gridWidth} × {gridHeight}</li>
              </ul>
            </div>

            <p className="text-gray-600 text-sm">
              การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </p>
          </div>

          <DialogFooter className="flex gap-3">
            <Button
              onClick={() => setShowConfirmDialog(false)}
              variant="outline"
              className="bg-white border-gray-300 hover:bg-gray-50 text-gray-700"
            >
              ยกเลิก
            </Button>
            <Button
              onClick={confirmSave}
              className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white"
            >
              ยืนยันและบันทึก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GridConfig;

