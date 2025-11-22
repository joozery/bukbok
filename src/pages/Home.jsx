import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, ZoomOut, Share2, Upload, Info, Map, Layers, Search, Plus, Minus, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/toaster';
import { toast } from '@/components/ui/use-toast';
import ImageCropModal from '@/components/ImageCropModal';
import PaymentModal from '@/components/PaymentModal';
import OnboardingModal from '@/components/OnboardingModal';
import ContactModal from '@/components/ContactModal';
import ShareModal from '@/components/ShareModal';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import adminService from '@/services/adminService';
import imageService from '@/services/imageService';
import bgImage from '@/assets/bg.jpg';

function Home() {
  const { user } = useAuth();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);
  const [selectedBlocks, setSelectedBlocks] = useState(null);
  const [showImageCrop, setShowImageCrop] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [croppedImage, setCroppedImage] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [lastPanPosition, setLastPanPosition] = useState({ x: 0, y: 0 });
  const [placedImages, setPlacedImages] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Will be set based on screen size in useEffect
  
  // Grid config from API
  const [gridWidth, setGridWidth] = useState(306);
  const [gridHeight, setGridHeight] = useState(156);
  const [pricePerBlock, setPricePerBlock] = useState(10);
  const [loading, setLoading] = useState(true);
  
  const containerRef = useRef(null);
  const boardRef = useRef(null);

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('bukbok_onboarding_seen');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }

    // Set sidebar state based on screen size
    const handleResize = () => {
      if (window.innerWidth >= 1024) { // lg breakpoint
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    // Set initial state
    handleResize();

    // Add resize listener
    window.addEventListener('resize', handleResize);

    // Load data from API
    loadInitialData();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Load grid config and price from admin settings
      const gridResponse = await adminService.getGridConfig();
      if (gridResponse.success) {
        setGridWidth(gridResponse.data.gridWidth || 306);
        setGridHeight(gridResponse.data.gridHeight || 156);
        setPricePerBlock(gridResponse.data.pricePerBlock || 10);
      }

      // Load placed images (only visible ones for public view)
      const imagesResponse = await imageService.getPublicImages();
      if (imagesResponse.success) {
        setPlacedImages(imagesResponse.data);
      }
    } catch (error) {
      console.error('Load initial data error:', error);
      // Use default values on error
      setGridWidth(306);
      setGridHeight(156);
      setPricePerBlock(10);
      setPlacedImages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY * -0.001;
    const newZoom = Math.min(Math.max(0.5, zoom + delta), 4);
    setZoom(newZoom);
  };

  const handleMouseDown = (e) => {
    // Don't allow selection while loading
    if (loading) return;

    // Pan mode: Middle click (button 1), Right click (button 2), or Shift + Left click
    if (e.button === 1 || e.button === 2 || e.shiftKey) {
      setIsPanning(true);
      setLastPanPosition({ x: e.clientX, y: e.clientY });
      e.preventDefault();
      return;
    }

    // Selection mode: Left click only (button 0)
    if (e.button === 0) {
      const rect = boardRef.current.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) / (20 * zoom));
      const y = Math.floor((e.clientY - rect.top) / (20 * zoom));
      
      if (x >= 0 && x < gridWidth && y >= 0 && y < gridHeight) {
        setIsDragging(true);
        setDragStart({ x, y });
        setDragEnd({ x, y });
      }
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning) {
      const deltaX = e.clientX - lastPanPosition.x;
      const deltaY = e.clientY - lastPanPosition.y;
      setPan(prev => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
      setLastPanPosition({ x: e.clientX, y: e.clientY });
      return;
    }

    if (!isDragging) return;

    const rect = boardRef.current.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / (20 * zoom));
    const y = Math.floor((e.clientY - rect.top) / (20 * zoom));
    
    if (x >= 0 && x < gridWidth && y >= 0 && y < gridHeight) {
      setDragEnd({ x, y });
    }
  };

  const handleMouseUp = () => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (isDragging && dragStart && dragEnd) {
      const minX = Math.min(dragStart.x, dragEnd.x);
      const maxX = Math.max(dragStart.x, dragEnd.x);
      const minY = Math.min(dragStart.y, dragEnd.y);
      const maxY = Math.max(dragStart.y, dragEnd.y);
      
      setSelectedBlocks({
        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1
      });
    }
    setIsDragging(false);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.5, 0.5));
  };

  const handleUpload = () => {
    if (!selectedBlocks) {
      toast({
        title: "ยังไม่ได้เลือกพื้นที่",
        description: "กรุณาเลือกพื้นที่บนแผนที่ก่อนลากเพื่อเลือก",
        variant: "destructive"
      });
      return;
    }
    
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setUploadedImage(event.target.result);
          setShowImageCrop(true);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleCropComplete = (croppedImage) => {
    setCroppedImage(croppedImage);
    setShowImageCrop(false);
    setShowPayment(true);
  };

  const handlePaymentComplete = async (paymentSlip) => {
    console.log('💰 Payment complete called with slip:', paymentSlip?.name);
    console.log('📊 Current state:', { 
      selectedBlocks, 
      croppedImage: croppedImage ? 'exists' : 'null',
      placedImagesCount: placedImages.length 
    });
    
    if (selectedBlocks && croppedImage) {
      try {
        // Upload image to backend with payment slip
        const response = await imageService.uploadBase64Image(
          croppedImage,
          selectedBlocks.x,
          selectedBlocks.y,
          selectedBlocks.width,
          selectedBlocks.height,
          paymentSlip // Pass payment slip
        );

        if (response.success) {
          console.log('✅ Order submitted to backend:', response.data);
          
          toast({
            title: "✅ ส่งคำสั่งซื้อสำเร็จ!",
            description: "กรุณารอแอดมินตรวจสอบและอนุมัติคำสั่งซื้อของคุณ",
          });

          // Don't reload images yet - they will show after admin approval
        } else {
          throw new Error(response.message || 'ส่งคำสั่งซื้อไม่สำเร็จ');
        }
      } catch (error) {
        console.error('Submit order error:', error);
        toast({
          title: "เกิดข้อผิดพลาด",
          description: error.message || "ไม่สามารถส่งคำสั่งซื้อได้",
          variant: "destructive"
        });
      }
      
      // Reset states
      setSelectedBlocks(null);
      setDragStart(null);
      setDragEnd(null);
      setCroppedImage(null);
      setUploadedImage(null);
    } else {
      console.error('❌ Cannot place image - missing data!', { selectedBlocks, croppedImage });
    }
  };

  const getSelectionStyle = () => {
    if (!dragStart || !dragEnd) return null;

    const minX = Math.min(dragStart.x, dragEnd.x);
    const maxX = Math.max(dragStart.x, dragEnd.x);
    const minY = Math.min(dragStart.y, dragEnd.y);
    const maxY = Math.max(dragStart.y, dragEnd.y);

    return {
      left: `${minX * 20}px`,
      top: `${minY * 20}px`,
      width: `${(maxX - minX + 1) * 20}px`,
      height: `${(maxY - minY + 1) * 20}px`,
    };
  };

  const totalPrice = selectedBlocks 
    ? selectedBlocks.width * selectedBlocks.height * pricePerBlock 
    : 0;

  return (
    <>
      <Helmet>
        <title>Bukbok Board - Interactive Map</title>
        <meta name="description" content="Explore the Bukbok Board metaverse map." />
      </Helmet>

      <div className="flex h-screen flex-col bg-[#080A0F] text-white overflow-hidden font-sans">
        <Header />
        
        <div className="flex flex-1 overflow-hidden relative">
          {/* Sidebar Component */}
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          
          <main 
            className={`relative flex-1 bg-[#05070A] overflow-hidden transition-all duration-300 ${
              sidebarOpen ? 'lg:ml-0' : 'lg:ml-0'
            }`}
            style={{
              backgroundImage: `url(${bgImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center center',
              backgroundRepeat: 'no-repeat',
            }}
          >
            {/* Mobile/Desktop Menu Button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="fixed top-20 left-4 z-30 bg-slate-900/90 backdrop-blur-sm p-3 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors shadow-lg"
            >
              <Menu className="h-5 w-5 text-white" />
            </button>

            {/* Loading Overlay */}
            {loading && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#05070A]/80 backdrop-blur-sm">
                <div className="text-center">
                  <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent mb-4"></div>
                  <p className="text-white text-lg">กำลังโหลดบอร์ด...</p>
                </div>
              </div>
            )}

            {/* Map Container */}
            <div
              ref={containerRef}
              className="absolute inset-0 cursor-crosshair"
              style={{ 
                cursor: isPanning ? 'grabbing' : loading ? 'wait' : 'crosshair'
              }}
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onContextMenu={(e) => e.preventDefault()}
            >
              <div
                ref={boardRef}
                className="absolute transition-transform duration-75 ease-out"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                  width: `${gridWidth * 20}px`,
                  height: `${gridHeight * 20}px`,
                  // Subtle grid lines - not too dark
                  backgroundImage: 'linear-gradient(to right, rgba(30, 64, 175, 0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 64, 175, 0.3) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                  backgroundColor: '#0B1221',
                  boxShadow: '0 0 100px rgba(37, 99, 235, 0.1) inset'
                }}
              >
                 {/* Map Center Marker for visual reference */}
                <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-blue-500 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-50 blur-sm" />
                
                {/* Placed Images */}
                {console.log('🖼️ Rendering placed images:', placedImages.length, placedImages)}
                {placedImages.map((placedImg) => {
                  console.log('🎨 Rendering image:', placedImg.id, `at (${placedImg.gridX}, ${placedImg.gridY})`);
                  return (
                    <div
                      key={placedImg.id}
                      className="absolute z-10"
                      style={{
                        left: `${placedImg.gridX * 20}px`,
                        top: `${placedImg.gridY * 20}px`,
                        width: `${placedImg.gridWidth * 20}px`,
                        height: `${placedImg.gridHeight * 20}px`,
                      }}
                    >
                      <img
                        src={placedImg.imageUrl}
                        alt="Placed"
                        className="w-full h-full object-cover rounded border-2 border-blue-400 shadow-lg"
                      />
                    </div>
                  );
                })}
                
                {/* Selection Overlay */}
                {(isDragging || selectedBlocks) && getSelectionStyle() && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute bg-blue-500/20 border border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)] backdrop-blur-[1px]"
                    style={getSelectionStyle()}
                  >
                    {/* Selection corner accents */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-white" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-white" />
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-white" />
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-white" />
                  </motion.div>
                )}
              </div>
            </div>

            {/* Top Right Search Overlay */}
            <div className="absolute top-4 right-4 z-30">
              <Button size="icon" variant="secondary" className="rounded-full h-10 w-10 bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 shadow-lg">
                <Search className="h-5 w-5" />
              </Button>
            </div>

            {/* Floating Right Controls */}
            <div className="absolute bottom-8 right-4 flex flex-col gap-2 z-30">
              <div className="bg-slate-800/90 backdrop-blur-md rounded-lg border border-slate-700 p-1 flex flex-col gap-1 shadow-xl">
                <Button variant="ghost" size="icon" onClick={handleZoomIn} className="text-slate-300 hover:text-white hover:bg-slate-700 h-8 w-8">
                  <Plus className="h-5 w-5" />
                </Button>
                <div className="h-[1px] bg-slate-700 w-full" />
                <Button variant="ghost" size="icon" onClick={handleZoomOut} className="text-slate-300 hover:text-white hover:bg-slate-700 h-8 w-8">
                  <Minus className="h-5 w-5" />
                </Button>
              </div>

              <Button 
                size="icon" 
                onClick={() => setShowShare(true)} 
                className="rounded-lg h-10 w-10 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-white shadow-xl"
                title="แชร์"
              >
                <Share2 className="h-5 w-5" />
              </Button>

              <Button 
                size="icon" 
                onClick={() => setShowContact(true)} 
                className="rounded-lg h-10 w-10 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-white shadow-xl"
                title="ติดต่อเรา"
              >
                <Info className="h-5 w-5" />
              </Button>
            </div>

            {/* Bottom Left Info Panel (HUD Style) - Responsive */}
            <AnimatePresence>
              {selectedBlocks && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="absolute bottom-4 left-4 lg:bottom-8 lg:left-8 z-30 w-72 sm:w-80 max-w-[calc(100vw-2rem)]"
                >
                  <div className="bg-slate-900/95 backdrop-blur-xl border border-blue-500/30 rounded-lg shadow-2xl overflow-hidden">
                    {/* Header Stripe */}
                    <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-purple-600" />
                    
                    <div className="p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg text-white flex items-center gap-2">
                            <Map className="h-4 w-4 text-blue-400" />
                            พื้นที่ที่เลือก
                          </h3>
                          <p className="text-slate-400 text-xs mt-1">พิกัดที่ดิน</p>
                        </div>
                        <span className="bg-blue-500/10 text-blue-400 text-xs px-2 py-1 rounded font-mono border border-blue-500/20">
                          {selectedBlocks.x}, {selectedBlocks.y}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 py-2 border-y border-slate-800">
                        <div className="bg-slate-800/50 p-2 rounded">
                          <span className="text-slate-500 text-xs block mb-1">ขนาด</span>
                          <span className="text-white font-mono">{selectedBlocks.width} × {selectedBlocks.height}</span>
                        </div>
                        <div className="bg-slate-800/50 p-2 rounded">
                          <span className="text-slate-500 text-xs block mb-1">ราคา</span>
                          <span className="text-blue-400 font-bold">{totalPrice.toLocaleString()} ฿</span>
                        </div>
                      </div>

                      <Button
                        onClick={handleUpload}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold shadow-[0_0_15px_rgba(37,99,235,0.3)] border border-blue-500/50"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        อัปโหลดรูปภาพ
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Empty State / Prompt - Responsive */}
            {!selectedBlocks && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute bottom-4 left-4 lg:bottom-8 lg:left-8 z-20 bg-slate-900/80 backdrop-blur-md p-3 lg:p-4 rounded-lg border border-slate-700/50 text-xs lg:text-sm text-slate-400 max-w-[calc(100vw-2rem)] lg:max-w-xs pointer-events-none"
              >
                <p className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-blue-400 flex-shrink-0" />
                  <span className="hidden sm:inline">ลากบนแผนที่เพื่อเลือกที่ดิน</span>
                  <span className="sm:hidden">ลากเพื่อเลือกพื้นที่</span>
                </p>
              </motion.div>
            )}
          </main>
        </div>

        {/* Modals */}
        <OnboardingModal open={showOnboarding} onOpenChange={setShowOnboarding} />
        <ContactModal open={showContact} onOpenChange={setShowContact} />
        <ShareModal open={showShare} onOpenChange={setShowShare} />
        
        {showImageCrop && (
          <ImageCropModal
            image={uploadedImage}
            aspectRatio={selectedBlocks ? selectedBlocks.width / selectedBlocks.height : 1}
            onComplete={handleCropComplete}
            onClose={() => setShowImageCrop(false)}
          />
        )}

        {showPayment && (
          <PaymentModal
            amount={totalPrice}
            open={showPayment}
            onOpenChange={setShowPayment}
            termsAccepted={termsAccepted}
            onTermsChange={setTermsAccepted}
            onShowTerms={() => setShowTerms(true)}
            onPaymentComplete={handlePaymentComplete}
          />
        )}

        <Dialog open={showTerms} onOpenChange={setShowTerms}>
          <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">ข้อกำหนดและเงื่อนไข</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-slate-300 leading-relaxed">
              <p className="font-medium">ข้อกำหนดและเงื่อนไขสำหรับการซื้อที่ดินใน Bukbok Board...</p>
              <p>1. การชำระเงินจะต้องดำเนินการผ่านระบบพร้อมเพย์เท่านั้น</p>
              <p>2. ที่ดินที่ซื้อไปแล้วไม่สามารถคืนหรือเปลี่ยนแปลงได้</p>
              <p>3. ผู้ซื้อต้องรับผิดชอบในเนื้อหาที่อัปโหลดลงบนที่ดิน</p>
            </div>
            <DialogFooter>
              <Button 
                onClick={() => setShowTerms(false)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 font-medium"
              >
                ปิด
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}

export default Home;
