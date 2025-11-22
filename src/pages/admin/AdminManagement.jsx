import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Search, UserPlus, Shield, Trash2, Mail, Calendar, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import userService from '@/services/userService';

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllAdmins();
      if (response.success) {
        // Ensure response.data is always an array
        const adminsData = Array.isArray(response.data) ? response.data : [];
        setAdmins(adminsData);
      } else {
        setAdmins([]);
      }
    } catch (error) {
      console.error('Load admins error:', error);
      setAdmins([]);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดข้อมูล Admin ได้",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredAdmins = admins.filter(admin =>
    admin.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddAdmin = async () => {
    if (!newAdminEmail || !newAdminPassword || !newAdminName) {
      toast({
        title: "กรุณากรอกข้อมูลให้ครบถ้วน",
        description: "โปรดกรอกอีเมล, รหัสผ่าน และชื่อ",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(true);

    try {
      const response = await userService.createAdmin(
        newAdminEmail,
        newAdminPassword,
        newAdminName
      );

      if (response.success) {
        toast({
          title: "✅ เพิ่ม Admin สำเร็จ",
          description: `เพิ่ม ${newAdminEmail} เข้าสู่ระบบแล้ว`,
        });

        // Reset form
        setNewAdminEmail('');
        setNewAdminPassword('');
        setNewAdminName('');
        setShowAddDialog(false);

        // Reload admins
        loadAdmins();
      }
    } catch (error) {
      console.error('Create admin error:', error);
      toast({
        title: "ไม่สามารถเพิ่ม Admin ได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!selectedAdmin) return;

    setSubmitting(true);

    try {
      const response = await userService.deleteAdmin(selectedAdmin.id);

      if (response.success) {
        toast({
          title: "✅ ลบ Admin สำเร็จ",
          description: `ลบ ${selectedAdmin.email} เรียบร้อยแล้ว`,
        });

        setShowDeleteDialog(false);
        setSelectedAdmin(null);

        // Reload admins
        loadAdmins();
      }
    } catch (error) {
      console.error('Delete admin error:', error);
      toast({
        title: "ไม่สามารถลบ Admin ได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getRoleBadge = (isAdmin) => {
    if (isAdmin) {
      return (
        <Badge className="bg-blue-100 text-blue-700 border-0 flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3" />
          Admin
        </Badge>
      );
    }
    return (
      <Badge className="bg-gray-100 text-gray-700 border-0">
        User
      </Badge>
    );
  };

  return (
    <>
      <Helmet>
        <title>Admin - จัดการ Admin</title>
      </Helmet>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">จัดการ Admin</h2>
              <p className="text-gray-600 mt-1">จัดการและดูข้อมูล Admin ทั้งหมดในระบบ</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-lg border border-purple-200">
                <Shield className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="text-xs text-purple-600">Admin ทั้งหมด</div>
                  <div className="text-lg font-bold text-purple-700">{admins.length}</div>
                </div>
              </div>
              <Button
                onClick={() => setShowAddDialog(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                เพิ่ม Admin
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="ค้นหา Admin (อีเมล, ชื่อ)..."
                className="pl-9 pr-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:border-blue-300 focus:ring-1 focus:ring-blue-300 text-sm w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-gray-600 font-semibold">อีเมล</TableHead>
                  <TableHead className="text-gray-600 font-semibold">ชื่อ</TableHead>
                  <TableHead className="text-gray-600 font-semibold">บทบาท</TableHead>
                  <TableHead className="text-gray-600 font-semibold">รหัสผ่าน</TableHead>
                  <TableHead className="text-gray-600 font-semibold">วันที่สร้าง</TableHead>
                  <TableHead className="text-gray-600 font-semibold text-center">จัดการ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white">
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center">
                      <div className="flex items-center justify-center gap-2 text-gray-500">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        กำลังโหลด...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredAdmins.length > 0 ? (
                  filteredAdmins.map((admin) => (
                    <TableRow key={admin.id} className="hover:bg-gray-50 transition-colors duration-150">
                      <TableCell className="font-medium text-gray-800 flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        {admin.email}
                      </TableCell>
                      <TableCell className="text-gray-700">{admin.name || '-'}</TableCell>
                      <TableCell>
                        {getRoleBadge(admin.is_admin)}
                      </TableCell>
                      <TableCell className="text-gray-600 font-mono text-sm">
                        ••••••••
                      </TableCell>
                      <TableCell className="text-gray-600 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          {admin.created_at ? new Date(admin.created_at).toLocaleDateString('th-TH') : '-'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => {
                              setSelectedAdmin(admin);
                              setShowDeleteDialog(true);
                            }}
                            disabled={submitting}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-gray-500">
                      {searchTerm ? 'ไม่พบ Admin ที่ค้นหา' : 'ยังไม่มี Admin ในระบบ'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">หมายเหตุ:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Admin ที่สร้างจะสามารถเข้าสู่ระบบได้ทันที</li>
                <li>รหัสผ่านจะถูกเข้ารหัสด้วย bcrypt อัตโนมัติ</li>
                <li>ไม่สามารถลบตัวเองได้</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Add Admin Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-white border-gray-200 text-gray-900">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">เพิ่ม Admin ใหม่</DialogTitle>
            <DialogDescription className="text-gray-600">
              กรอกข้อมูล Admin ที่ต้องการเพิ่มเข้าสู่ระบบ
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email" className="text-gray-700">อีเมล</Label>
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@example.com"
                className="bg-gray-50 border-gray-200"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="admin-name" className="text-gray-700">ชื่อ</Label>
              <Input
                id="admin-name"
                type="text"
                placeholder="ชื่อ Admin"
                className="bg-gray-50 border-gray-200"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="admin-password" className="text-gray-700">รหัสผ่าน</Label>
              <Input
                id="admin-password"
                type="password"
                placeholder="รหัสผ่าน"
                className="bg-gray-50 border-gray-200"
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowAddDialog(false);
                setNewAdminEmail('');
                setNewAdminPassword('');
                setNewAdminName('');
              }}
              className="bg-white border-gray-300 hover:bg-gray-50 text-gray-700"
              disabled={submitting}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleAddAdmin}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  กำลังเพิ่ม...
                </>
              ) : (
                'เพิ่ม Admin'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-white border-gray-200 text-gray-900">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">ยืนยันการลบ Admin</DialogTitle>
            <DialogDescription className="text-gray-600">
              คุณแน่ใจหรือไม่ว่าต้องการลบ Admin <span className="font-semibold text-gray-900">{selectedAdmin?.email}</span>?
              <br />
              <span className="text-red-600 font-medium">การดำเนินการนี้ไม่สามารถย้อนกลับได้</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setSelectedAdmin(null);
              }}
              className="bg-white border-gray-300 hover:bg-gray-50 text-gray-700"
              disabled={submitting}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleDeleteAdmin}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  กำลังลบ...
                </>
              ) : (
                'ลบ Admin'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminManagement;

