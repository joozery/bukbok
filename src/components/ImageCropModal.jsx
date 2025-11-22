import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ZoomIn, ZoomOut, RotateCw } from 'lucide-react';

const ImageCropModal = ({ image, aspectRatio, onComplete, onClose }) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const canvasRef = useRef(null);

  const handleComplete = () => {
    // In a real implementation, this would crop the image based on zoom and rotation
    // For now, we'll just pass the original image
    onComplete(image);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">ครอบตัดและปรับแต่งรูปภาพของคุณ</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-3">
          {/* Image Preview */}
          <div className="relative bg-slate-800 rounded-lg overflow-hidden border-2 border-slate-700" style={{ aspectRatio: aspectRatio }}>
            <img
              src={image}
              alt="Preview"
              className="w-full h-full object-contain"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transition: 'transform 0.2s'
              }}
            />
          </div>

          {/* Controls */}
          <div className="space-y-3">
            {/* Zoom Control */}
            <div className="space-y-2 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">ซูม</span>
                <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <ZoomOut className="h-4 w-4 text-slate-400" />
                <Slider
                  value={[zoom]}
                  onValueChange={(value) => setZoom(value[0])}
                  min={0.5}
                  max={2}
                  step={0.1}
                  className="flex-1"
                />
                <ZoomIn className="h-4 w-4 text-slate-400" />
              </div>
            </div>

            {/* Rotation Control */}
            <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-lg border border-slate-700">
              <span className="text-xs font-semibold text-white">การหมุน</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRotation((rotation + 90) % 360)}
                className="bg-slate-700 border-slate-600 hover:bg-slate-600 text-white font-medium text-xs h-8"
              >
                <RotateCw className="h-3 w-3 mr-1.5" />
                หมุน 90°
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="bg-slate-800 border-slate-600 hover:bg-slate-700 text-white font-medium text-sm"
            size="sm"
          >
            ยกเลิก
          </Button>
          <Button
            onClick={handleComplete}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 font-medium text-sm"
            size="sm"
          >
            ดำเนินการชำระเงิน
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImageCropModal;
