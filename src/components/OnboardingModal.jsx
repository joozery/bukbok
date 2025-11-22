
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, ZoomOut, Move, Upload, CreditCard, ChevronRight, ChevronLeft, Palette } from 'lucide-react';

const OnboardingModal = ({ open, onOpenChange }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const steps = [
    {
      icon: <ZoomIn className="h-12 w-12 text-blue-400" />,
      title: "ซูมและนำทาง",
      description: "ใช้ล้อเมาส์เพื่อซูมเข้าและออก กดปุ่มกลางเมาส์หรือ Shift + ลากเพื่อเลื่อนไปรอบๆ บอร์ด"
    },
    {
      icon: <Move className="h-12 w-12 text-purple-400" />,
      title: "เลือกช่อง",
      description: "คลิกและลากบนบอร์ดเพื่อเลือกหลายช่อง การเลือกของคุณจะถูกไฮไลท์เป็นสีฟ้า"
    },
    {
      icon: <Upload className="h-12 w-12 text-green-400" />,
      title: "อัปโหลดรูปภาพ",
      description: "หลังจากเลือกช่องแล้ว ให้คลิกปุ่ม 'อัปโหลดรูปภาพ' คุณสามารถครอปและปรับรูปภาพให้พอดีได้"
    },
    {
      icon: <CreditCard className="h-12 w-12 text-yellow-400" />,
      title: "ชำระเงิน",
      description: "ตรวจสอบการเลือกและราคา ยอมรับข้อกำหนดและเงื่อนไข จากนั้นชำระเงินผ่าน QR Code พร้อมเพย์"
    }
  ];

  const handleClose = () => {
    if (dontShowAgain) {
      localStorage.setItem('bukbok_onboarding_seen', 'true');
    }
    onOpenChange(false);
    setCurrentStep(0);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center flex items-center justify-center gap-2">
            ยินดีต้อนรับสู่ Bukbok Board! <Palette className="h-6 w-6 text-purple-400" />
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-center">
            เรียนรู้วิธีใช้บอร์ดใน {steps.length} ขั้นตอนง่ายๆ
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="text-center space-y-4"
            >
              <div className="flex justify-center">
                {steps[currentStep].icon}
              </div>
              <h3 className="text-xl font-semibold">{steps[currentStep].title}</h3>
              <p className="text-slate-300">{steps[currentStep].description}</p>
            </motion.div>
          </AnimatePresence>

          {/* Progress Indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 w-2 rounded-full transition-all ${
                  index === currentStep ? 'bg-blue-500 w-8' : 'bg-slate-600'
                }`}
              />
            ))}
          </div>
        </div>

        <DialogFooter className="flex-col gap-4">
          <div className="flex items-center justify-between w-full">
            <Button
              variant="ghost"
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="text-white hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              ก่อนหน้า
            </Button>

            <Button
              onClick={handleNext}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              {currentStep === steps.length - 1 ? 'เข้าใจแล้ว!' : 'ถัดไป'}
              {currentStep !== steps.length - 1 && <ChevronRight className="h-4 w-4 ml-2" />}
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="dont-show"
              checked={dontShowAgain}
              onCheckedChange={setDontShowAgain}
            />
            <Label
              htmlFor="dont-show"
              className="text-sm text-slate-400 cursor-pointer"
            >
              ไม่ต้องแสดงอีก
            </Label>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingModal;
