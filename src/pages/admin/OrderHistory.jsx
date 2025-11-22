import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock, RefreshCw, Loader2, ExternalLink, Eye, Download, Search } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import imageService from '@/services/imageService';
import orderService from '@/services/orderService';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [filter, setFilter] = useState('all'); // Default to 'all' to show all orders
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      
      // Get orders and images data
      const [ordersResponse, imagesResponse] = await Promise.all([
        orderService.getAllOrders(),
        imageService.getAllImages()
      ]);
      
      if (ordersResponse.success && imagesResponse.success) {
        // Ensure both are arrays
        const ordersData = Array.isArray(ordersResponse.data) ? ordersResponse.data : [];
        const imagesData = Array.isArray(imagesResponse.data) ? imagesResponse.data : [];
        
        // Merge orders with image data
        const ordersWithImages = ordersData.map(order => {
          const image = imagesData.find(img => img.id === order.imageId);
          return {
            ...order,
            imageUrl: image?.imageUrl,
            paymentSlipUrl: image?.paymentSlipUrl,
            status: order.approvalStatus || 'pending'
          };
        });
        setOrders(ordersWithImages);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error('Load orders error:', error);
      setOrders([]);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดข้อมูลได้",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (orderId) => {
    try {
      setActionLoading(orderId);
      const order = orders.find(o => o.id === orderId);
      if (!order || !order.imageId) return;

      const response = await imageService.approveImage(order.imageId);
      
      if (response.success) {
        await loadOrders();
        toast({
          title: "✅ อนุมัติสำเร็จ",
          description: "รูปภาพถูกอนุมัติและแสดงบนบอร์ดแล้ว",
        });
      }
    } catch (error) {
      console.error('Approve order error:', error);
      toast({
        title: "ไม่สามารถอนุมัติได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (orderId) => {
    try {
      setActionLoading(orderId);
      const order = orders.find(o => o.id === orderId);
      if (!order || !order.imageId) return;

      const response = await imageService.rejectImage(order.imageId);
      
      if (response.success) {
        await loadOrders();
        toast({
          title: "ปฏิเสธสำเร็จ",
          description: "คำสั่งซื้อถูกปฏิเสธแล้ว",
        });
      }
    } catch (error) {
      console.error('Reject order error:', error);
      toast({
        title: "ไม่สามารถปฏิเสธได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handlePreviewClick = (order) => {
    setSelectedOrder(order);
    setShowPreviewDialog(true);
  };

  const exportToCSV = () => {
    if (orders.length === 0) {
      toast({
        title: "ไม่มีข้อมูล",
        description: "ยังไม่มีรายการสั่งซื้อให้ Export",
        variant: "destructive"
      });
      return;
    }

    const headers = ['Order ID', 'วันที่/เวลา', 'Email', 'จำนวนบล็อก', 'มูลค่า (บาท)', 'สถานะ', 'พิกัด X', 'พิกัด Y', 'ความกว้าง', 'ความสูง'];
    const csvContent = [
      headers.join(','),
      ...orders.map(order => [
        order.orderId || order.id,
        new Date(order.createdAt).toLocaleString('th-TH'),
        order.username || 'ไม่ระบุ',
        order.blockCount,
        order.amount,
        order.status,
        order.xPosition,
        order.yPosition,
        order.width,
        order.height
      ].join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `bukbok_orders_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: "✅ Export สำเร็จ",
      description: `Export รายการ ${orders.length} รายการแล้ว`,
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'รออนุมัติ', variant: 'secondary', icon: Clock, color: 'bg-yellow-100 text-yellow-800' },
      approved: { label: 'อนุมัติแล้ว', variant: 'default', icon: CheckCircle, color: 'bg-green-100 text-green-800' },
      rejected: { label: 'ปฏิเสธ', variant: 'destructive', icon: XCircle, color: 'bg-red-100 text-red-800' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge className={`gap-1 ${config.color}`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'all' || order.status === filter;
    const matchesSearch = !searchTerm || 
      (order.orderId && order.orderId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.username && order.username.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const stats = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    approved: orders.filter(o => o.status === 'approved').length,
    rejected: orders.filter(o => o.status === 'rejected').length,
    totalRevenue: orders.filter(o => o.status === 'approved').reduce((sum, o) => sum + parseFloat(o.amount || 0), 0)
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">คำสั่งซื้อพื้นที่บอร์ด</h1>
        <p className="text-gray-600 mt-2">ตรวจสอบสลิปและอนุมัติคำสั่งซื้อพื้นที่โฆษณา</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700 font-medium">รออนุมัติ</p>
              <p className="text-3xl font-bold text-yellow-900 mt-1">{stats.pending}</p>
            </div>
            <Clock className="h-10 w-10 text-yellow-500" />
          </div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700 font-medium">อนุมัติแล้ว</p>
              <p className="text-3xl font-bold text-green-900 mt-1">{stats.approved}</p>
            </div>
            <CheckCircle className="h-10 w-10 text-green-500" />
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700 font-medium">ปฏิเสธ</p>
              <p className="text-3xl font-bold text-red-900 mt-1">{stats.rejected}</p>
            </div>
            <XCircle className="h-10 w-10 text-red-500" />
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-700 font-medium">รายได้รวม</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">{stats.totalRevenue.toLocaleString()} ฿</p>
            </div>
            <Download className="h-10 w-10 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-1 inline-flex gap-1">
          <Button
            variant={filter === 'all' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('all')}
            className={filter === 'all' ? '' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}
          >
            ทั้งหมด ({stats.all})
          </Button>
          <Button
            variant={filter === 'pending' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('pending')}
            className={filter === 'pending' ? '' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}
          >
            <Clock className="h-4 w-4 mr-1" />
            รออนุมัติ
            {stats.pending > 0 && (
              <Badge variant="destructive" className="ml-2">{stats.pending}</Badge>
            )}
          </Button>
          <Button
            variant={filter === 'approved' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('approved')}
            className={filter === 'approved' ? '' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            อนุมัติแล้ว
          </Button>
          <Button
            variant={filter === 'rejected' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('rejected')}
            className={filter === 'rejected' ? '' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}
          >
            <XCircle className="h-4 w-4 mr-1" />
            ปฏิเสธ
          </Button>
        </div>

        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="ค้นหาด้วย Order ID หรือ Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={loadOrders}
        disabled={loading}
        className="bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
      >
        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
        รีเฟรช
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={exportToCSV}
        className="bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
      >
        <Download className="h-4 w-4 mr-2" />
        Export CSV
      </Button>
    </div>

      {/* Orders Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">ไม่พบคำสั่งซื้อ</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">วันที่</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">ผู้สั่งซื้อ</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">พื้นที่</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">ราคา</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">สถานะ</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      #{order.orderId || order.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString('th-TH', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.userName || order.userEmail || order.username || 'ไม่ระบุ'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ({order.xPosition}, {order.yPosition}) • {order.width}×{order.height}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {parseFloat(order.amount).toLocaleString()} ฿
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePreviewClick(order)}
                          className="bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          ดู
                        </Button>
                        {order.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleApprove(order.id)}
                              disabled={actionLoading === order.id}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              {actionLoading === order.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  อนุมัติ
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(order.id)}
                              disabled={actionLoading === order.id}
                            >
                              {actionLoading === order.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3 mr-1" />
                                  ปฏิเสธ
                                </>
                              )}
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-4xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900 text-xl font-bold">รายละเอียดคำสั่งซื้อ</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div>
                  <p className="text-gray-600 font-medium mb-1">Order ID:</p>
                  <p className="font-mono font-semibold text-gray-900">#{selectedOrder.orderId || selectedOrder.id}</p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium mb-1">สถานะ:</p>
                  <div>{getStatusBadge(selectedOrder.status)}</div>
                </div>
                <div>
                  <p className="text-gray-600 font-medium mb-1">ผู้สั่งซื้อ:</p>
                  <p className="font-semibold text-gray-900">{selectedOrder.userName || selectedOrder.userEmail || selectedOrder.username || 'ไม่ระบุ'}</p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium mb-1">วันที่:</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(selectedOrder.createdAt).toLocaleString('th-TH')}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium mb-1">ตำแหน่ง:</p>
                  <p className="font-semibold text-gray-900">
                    ({selectedOrder.xPosition}, {selectedOrder.yPosition})
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 font-medium mb-1">ขนาด:</p>
                  <p className="font-semibold text-gray-900">
                    {selectedOrder.width}×{selectedOrder.height} blocks ({selectedOrder.blockCount} blocks)
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600 font-medium mb-1">ราคารวม:</p>
                  <p className="font-bold text-2xl text-blue-600">
                    {parseFloat(selectedOrder.amount).toLocaleString()} ฿
                  </p>
                </div>
              </div>

              {/* Image Preview */}
              {selectedOrder.imageUrl && (
                <div className="bg-gray-100 rounded-lg p-4">
                  <p className="text-sm font-semibold text-gray-700 mb-3">รูปภาพที่ต้องการวาง:</p>
                  <img
                    src={selectedOrder.imageUrl}
                    alt="Order preview"
                    className="w-full rounded-lg border-2 border-gray-300"
                  />
                </div>
              )}

              {/* Payment Slip */}
              {selectedOrder.paymentSlipUrl && (
                <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-lg font-bold text-blue-900">💳 สลิปโอนเงิน</span>
                    <Badge className="bg-blue-600 text-white">หลักฐานการชำระเงิน</Badge>
                  </div>
                  <div className="bg-white p-4 rounded-lg border border-blue-200">
                    <img
                      src={selectedOrder.paymentSlipUrl}
                      alt="Payment slip"
                      className="w-full max-w-md mx-auto rounded-lg border-2 border-gray-300 shadow-lg"
                    />
                  </div>
                  <Button
                    variant="default"
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => window.open(selectedOrder.paymentSlipUrl, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    เปิดสลิปในแท็บใหม่
                  </Button>
                </div>
              )}

              {/* Action Buttons */}
              {selectedOrder.status === 'pending' && (
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => {
                      handleApprove(selectedOrder.id);
                      setShowPreviewDialog(false);
                    }}
                    disabled={actionLoading === selectedOrder.id}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white h-12 text-base"
                  >
                    {actionLoading === selectedOrder.id ? (
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="h-5 w-5 mr-2" />
                    )}
                    อนุมัติคำสั่งซื้อ
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      handleReject(selectedOrder.id);
                      setShowPreviewDialog(false);
                    }}
                    disabled={actionLoading === selectedOrder.id}
                    className="flex-1 h-12 text-base"
                  >
                    {actionLoading === selectedOrder.id ? (
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    ) : (
                      <XCircle className="h-5 w-5 mr-2" />
                    )}
                    ปฏิเสธคำสั่งซื้อ
                  </Button>
                </div>
              )}
            </div>
          )}
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => setShowPreviewDialog(false)}
            className="bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
          >
            ปิด
          </Button>
        </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderHistory;
