import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, Trash2, RefreshCw, Loader2, ExternalLink } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import imageService from '@/services/imageService';

const ImageManagement = () => {
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    try {
      setLoading(true);
      const response = await imageService.getAllImages();
      
      if (response.success) {
        // Show only approved images
        const approvedImages = Array.isArray(response.data) 
          ? response.data.filter(img => img.status === 'approved')
          : [];
        setImages(approvedImages);
      } else {
        setImages([]);
      }
    } catch (error) {
      console.error('Load images error:', error);
      setImages([]);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดรูปภาพได้",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVisibility = async (imageId) => {
    try {
      setActionLoading(imageId);
      const image = images.find(img => img.id === imageId);
      const response = await imageService.toggleVisibility(imageId, !image.isHidden);
      
      if (response.success) {
        setImages(images.map(img => 
          img.id === imageId ? { ...img, isHidden: !img.isHidden } : img
        ));
        
        toast({
          title: response.data.isHidden ? "ซ่อนรูปภาพแล้ว" : "แสดงรูปภาพแล้ว",
          description: `รูปภาพ ID: ${imageId}`,
        });
      }
    } catch (error) {
      console.error('Toggle visibility error:', error);
      toast({
        title: "ไม่สามารถเปลี่ยนสถานะได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteClick = (image) => {
    setSelectedImage(image);
    setShowDeleteDialog(true);
  };

  const handlePreviewClick = (image) => {
    setSelectedImage(image);
    setShowPreviewDialog(true);
  };

  const confirmDelete = async () => {
    try {
      setActionLoading(selectedImage.id);
      const response = await imageService.deleteImage(selectedImage.id);
      
      if (response.success) {
        setImages(images.filter(img => img.id !== selectedImage.id));
        setShowDeleteDialog(false);
        
        toast({
          title: "✅ ลบรูปภาพสำเร็จ",
          description: "รูปภาพถูกลบออกจากบอร์ดแล้ว",
        });
      }
    } catch (error) {
      console.error('Delete image error:', error);
      toast({
        title: "ไม่สามารถลบรูปภาพได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
      setSelectedImage(null);
    }
  };

  const visibleImages = images.filter(img => !img.isHidden);
  const hiddenImages = images.filter(img => img.isHidden);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">จัดการรูปภาพ</h1>
        <p className="text-gray-600 mt-2">ซ่อน แสดง และลบรูปภาพที่อนุมัติแล้วบนบอร์ด</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700 font-medium">แสดงบนบอร์ด</p>
              <p className="text-3xl font-bold text-green-900 mt-1">{visibleImages.length}</p>
            </div>
            <Eye className="h-10 w-10 text-green-500" />
          </div>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700 font-medium">ซ่อนอยู่</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{hiddenImages.length}</p>
            </div>
            <EyeOff className="h-10 w-10 text-gray-500" />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={loadImages}
          disabled={loading}
          className="bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          รีเฟรช
        </Button>
      </div>

      {/* Images Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">ไม่พบรูปภาพ</p>
          <p className="text-sm text-gray-400 mt-2">รูปภาพจะแสดงที่นี่หลังจากแอดมินอนุมัติแล้ว</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {images.map((image) => (
            <div key={image.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
              {/* Image */}
              <div className="relative aspect-video bg-gray-100 cursor-pointer" onClick={() => handlePreviewClick(image)}>
                <img
                  src={image.imageUrl}
                  alt="Placed"
                  className="w-full h-full object-cover"
                />
                {image.isHidden && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                    <div className="text-center">
                      <EyeOff className="h-8 w-8 text-white mx-auto mb-2" />
                      <span className="text-white text-sm font-semibold">ซ่อนอยู่</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-3 space-y-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    ตำแหน่ง: ({image.gridX}, {image.gridY})
                  </p>
                  <p className="text-sm text-gray-800">
                    ขนาด: {image.gridWidth}×{image.gridHeight} blocks
                  </p>
                  <p className="text-sm text-gray-700 mt-1 font-medium">
                    ผู้อัพโหลด: {image.userName || image.userEmail || 'ไม่ระบุ'}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleVisibility(image.id)}
                    disabled={actionLoading === image.id}
                    className="flex-1 bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  >
                    {actionLoading === image.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : image.isHidden ? (
                      <>
                        <Eye className="h-3 w-3 mr-1" />
                        แสดง
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3 mr-1" />
                        ซ่อน
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteClick(image)}
                    disabled={actionLoading === image.id}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-3xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900 text-xl font-bold">รายละเอียดรูปภาพ</DialogTitle>
          </DialogHeader>
          {selectedImage && (
            <div className="space-y-4">
              <img
                src={selectedImage.imageUrl}
                alt="Preview"
                className="w-full rounded-lg border-2 border-gray-300"
              />
              <div className="grid grid-cols-2 gap-3 text-sm bg-gray-50 p-4 rounded-lg">
                <div>
                  <p className="text-gray-600 font-medium">ตำแหน่ง:</p>
                  <p className="font-semibold text-gray-900">({selectedImage.gridX}, {selectedImage.gridY})</p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium">ขนาด:</p>
                  <p className="font-semibold text-gray-900">{selectedImage.gridWidth}×{selectedImage.gridHeight} blocks</p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium">ผู้อัพโหลด:</p>
                  <p className="font-semibold text-gray-900">{selectedImage.userName || selectedImage.userEmail || 'ไม่ระบุ'}</p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium">สถานะ:</p>
                  <p className="font-semibold text-gray-900">{selectedImage.isHidden ? 'ซ่อนอยู่' : 'แสดงบนบอร์ด'}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreviewDialog(false)}>
              ปิด
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900">ยืนยันการลบ</DialogTitle>
            <DialogDescription className="text-gray-600">
              คุณแน่ใจหรือไม่ที่จะลบรูปภาพนี้? การกระทำนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setSelectedImage(null);
              }}
            >
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={actionLoading !== null}
            >
              {actionLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              ลบรูปภาพ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ImageManagement;
