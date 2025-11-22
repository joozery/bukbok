import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Search, UserPlus, Edit, Trash2, Mail, Calendar, ShoppingBag, Loader2, RefreshCw } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import userService from '@/services/userService';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      
      if (response.success) {
        // Ensure response.data is always an array
        const usersData = Array.isArray(response.data) ? response.data : [];
        setUsers(usersData);
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error('Load users error:', error);
      setUsers([]);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดข้อมูลผู้ใช้ได้",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    !user.isAdmin && (
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      setActionLoading(selectedUser.id);
      const response = await userService.deleteUser(selectedUser.id);
      
      if (response.success) {
        await loadUsers();
        toast({
          title: "✅ ลบผู้ใช้สำเร็จ",
          description: `ลบผู้ใช้ ${selectedUser.email} เรียบร้อยแล้ว`,
        });
        
        setShowDeleteDialog(false);
        setSelectedUser(null);
      }
    } catch (error) {
      console.error('Delete user error:', error);
      toast({
        title: "ไม่สามารถลบผู้ใช้ได้",
        description: error.message || "เกิดข้อผิดพลาด",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const getUserStatus = (user) => {
    if (user.orderCount > 0) {
      return { status: 'active', label: 'ใช้งานอยู่', color: 'bg-green-100 text-green-700' };
    }
    return { status: 'inactive', label: 'ไม่มีกิจกรรม', color: 'bg-gray-100 text-gray-600' };
  };

  return (
    <>
      <Helmet>
        <title>Admin - จัดการผู้ใช้งาน</title>
      </Helmet>
      <div className="p-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">จัดการผู้ใช้งาน</h2>
                <p className="text-gray-600 mt-1">จัดการและดูข้อมูลผู้ใช้งานทั้งหมดในระบบ</p>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadUsers}
                  disabled={loading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  รีเฟรช
                </Button>
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
                  <UserPlus className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="text-xs text-blue-600">ผู้ใช้งานทั้งหมด</div>
                    <div className="text-lg font-bold text-blue-700">{filteredUsers.length}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="ค้นหาผู้ใช้งาน (อีเมล, ชื่อ)..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">ไม่พบผู้ใช้งาน</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold text-gray-900">ผู้ใช้งาน</TableHead>
                    <TableHead className="font-semibold text-gray-900">สถานะ</TableHead>
                    <TableHead className="font-semibold text-gray-900">คำสั่งซื้อ</TableHead>
                    <TableHead className="font-semibold text-gray-900">วันที่สมัคร</TableHead>
                    <TableHead className="font-semibold text-gray-900 text-right">การจัดการ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => {
                    const status = getUserStatus(user);
                    return (
                      <TableRow key={user.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                              {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{user.name || 'ไม่ระบุชื่อ'}</div>
                              <div className="text-sm text-gray-600 flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={status.color}>
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-gray-900">
                            <ShoppingBag className="h-4 w-4 text-gray-500" />
                            <span className="font-semibold">{user.orderCount || 0}</span>
                            <span className="text-sm text-gray-500">คำสั่งซื้อ</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="h-4 w-4" />
                            {new Date(user.createdAt).toLocaleDateString('th-TH', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                // TODO: Implement edit functionality
                                toast({
                                  title: "ฟีเจอร์กำลังพัฒนา",
                                  description: "ฟีเจอร์แก้ไขข้อมูลผู้ใช้กำลังพัฒนา",
                                });
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                setSelectedUser(user);
                                setShowDeleteDialog(true);
                              }}
                              disabled={actionLoading === user.id}
                            >
                              {actionLoading === user.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900">ยืนยันการลบผู้ใช้</DialogTitle>
            <DialogDescription className="text-gray-600">
              คุณแน่ใจหรือไม่ที่จะลบผู้ใช้ <span className="font-semibold">{selectedUser?.email}</span>?
              <br />
              การกระทำนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setSelectedUser(null);
              }}
            >
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteUser}
              disabled={actionLoading !== null}
            >
              {actionLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              ลบผู้ใช้
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UserManagement;
