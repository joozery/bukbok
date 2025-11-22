import React, { useState } from 'react';
import { MapPin, Star, Home, Gamepad2, ShoppingCart, Calendar, Lightbulb, Flag, Building2, Info, X, ChevronLeft } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const Sidebar = ({ isOpen, onClose }) => {
  const [showPartners, setShowPartners] = useState(true);
  const [showMyLand, setShowMyLand] = useState(true);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar Container */}
      {isOpen && (
        <div className="fixed lg:relative inset-y-0 left-0 z-50 flex h-full">
          {/* Left Icon Bar */}
          <div className="w-14 bg-[#0A0C10] border-r border-slate-800 flex flex-col items-center py-4 gap-4">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
              1
            </div>
            <button className="w-8 h-8 flex items-center justify-center text-blue-500 hover:text-blue-400 transition-colors">
              <MapPin className="h-5 w-5" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <Calendar className="h-5 w-5" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <Gamepad2 className="h-5 w-5" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <ShoppingCart className="h-5 w-5" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <Building2 className="h-5 w-5" />
            </button>
            <div className="flex-1" />
            <button className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <Lightbulb className="h-5 w-5" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <Flag className="h-5 w-5" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <Info className="h-5 w-5" />
            </button>
          </div>

          {/* Main Sidebar Content */}
          <div className="w-64 bg-[#0B0E14] flex flex-col h-full relative">
          {/* Close Button (All screens) */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors z-10 flex items-center justify-center w-6 h-6 rounded hover:bg-slate-800"
            title="ซ่อน Sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Header */}
          <div className="p-4 border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wider font-semibold">
              <MapPin className="h-3 w-3" /> 
              <span>โหมดแผนที่</span>
            </div>
          </div>

          {/* Menu Items */}
          <div className="flex-1 overflow-y-auto">
            <button className="w-full flex items-center gap-3 p-4 hover:bg-slate-800/50 transition-colors text-white border-b border-slate-800/30">
              <Gamepad2 className="h-5 w-5" />
              <span className="font-medium">เล่น</span>
            </button>

            <button className="w-full flex items-center gap-3 p-4 hover:bg-slate-800/50 transition-colors text-slate-300 border-b border-slate-800/30">
              <ShoppingCart className="h-5 w-5" />
              <span className="font-medium">ซื้อที่ดิน</span>
            </button>
          </div>

          {/* Markers Section */}
          <div className="p-4 border-t border-slate-800 bg-[#0B0E14]">
            <div className="text-xs text-slate-500 font-semibold mb-4 uppercase tracking-wider">
              เครื่องหมาย
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-300 text-sm">
                  <Star className="h-4 w-4" />
                  <span>พาร์ทเนอร์</span>
                </div>
                <Switch 
                  checked={showPartners} 
                  onCheckedChange={setShowPartners}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-300 text-sm">
                  <Home className="h-4 w-4" />
                  <span>ที่ดินของฉัน</span>
                </div>
                <Switch 
                  checked={showMyLand} 
                  onCheckedChange={setShowMyLand}
                />
              </div>
            </div>
          </div>
        </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
