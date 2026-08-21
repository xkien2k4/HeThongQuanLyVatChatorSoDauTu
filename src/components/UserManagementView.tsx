import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, UserRole, DHHP_DEPARTMENTS } from '../types';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  GraduationCap,
  Shield,
  Phone,
  Mail,
  Building,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Trash2,
  Edit2,
  X,
  Sparkles,
  Calendar,
  Layers,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

const DEPARTMENTS = DHHP_DEPARTMENTS;

export const UserManagementView: React.FC = () => {
  const { allUsers, addUser, updateUser, deleteUser, bookings } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<'all' | 'lecturer' | 'admin'>('all');
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [resetPwdUser, setResetPwdUser] = useState<User | null>(null);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Form State for Adding / Editing
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formDept, setFormDept] = useState(DEPARTMENTS[0]);
  const [formPhone, setFormPhone] = useState('');
  const [formSpecialization, setFormSpecialization] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('lecturer');
  const [formPassword, setFormPassword] = useState('Dhhp@2026');
  const [formError, setFormError] = useState<string | null>(null);

  // Reset form
  const resetForm = () => {
    setFormName('');
    setFormCode('');
    setFormEmail('');
    setFormDept(DEPARTMENTS[0]);
    setFormPhone('');
    setFormSpecialization('');
    setFormRole('lecturer');
    setFormPassword('Dhhp@2026');
    setFormError(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (user: User) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormCode(user.code);
    setFormEmail(user.email);
    setFormDept(user.department);
    setFormPhone(user.phone || '');
    setFormSpecialization(user.specialization || '');
    setFormRole(user.role);
    setFormError(null);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formName.trim()) {
      setFormError('Vui lòng nhập họ và tên giảng viên / cán bộ.');
      return;
    }
    if (!formCode.trim()) {
      setFormError('Vui lòng nhập Mã Giảng viên (VD: GV-CNTT15).');
      return;
    }
    if (!formEmail.trim() || !formEmail.includes('@')) {
      setFormError('Vui lòng nhập địa chỉ email hợp lệ (@dhhp.edu.vn).');
      return;
    }

    if (editingUser) {
      // Update existing
      updateUser(editingUser.id, {
        name: formName.trim(),
        department: formDept,
        phone: formPhone.trim(),
        specialization: formSpecialization.trim(),
        role: formRole,
      });
      setActionSuccessMessage(`Đã cập nhật thông tin cho cán bộ ${formName} thành công!`);
      setEditingUser(null);
      resetForm();
      setTimeout(() => setActionSuccessMessage(null), 4000);
    } else {
      // Add new
      const result = addUser({
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        email: formEmail.trim().toLowerCase(),
        department: formDept,
        phone: formPhone.trim(),
        specialization: formSpecialization.trim(),
        role: formRole,
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0],
      });

      if (!result.success) {
        setFormError(result.message);
        return;
      }

      setActionSuccessMessage(result.message);
      setIsAddModalOpen(false);
      resetForm();
      setTimeout(() => setActionSuccessMessage(null), 4000);
    }
  };

  const handleDeleteConfirm = () => {
    if (deletingUserId) {
      const user = allUsers.find(u => u.id === deletingUserId);
      deleteUser(deletingUserId);
      setActionSuccessMessage(`Đã xóa tài khoản cán bộ ${user?.name || ''} khỏi hệ thống.`);
      setDeletingUserId(null);
      setTimeout(() => setActionSuccessMessage(null), 4000);
    }
  };

  const handleToggleStatus = (user: User) => {
    const newStatus = user.status === 'locked' ? 'active' : 'locked';
    updateUser(user.id, { status: newStatus });
    setActionSuccessMessage(`Đã ${newStatus === 'active' ? 'mở khóa' : 'tạm khóa'} tài khoản của ${user.name}.`);
    setTimeout(() => setActionSuccessMessage(null), 3000);
  };

  const handleResetPassword = (user: User) => {
    setResetPwdUser(user);
  };

  // Filtered users
  const filteredUsers = allUsers.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.specialization && user.specialization.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDept = selectedDept === 'all' || user.department === selectedDept;
    const matchesRole = selectedRoleFilter === 'all' || user.role === selectedRoleFilter;

    return matchesSearch && matchesDept && matchesRole;
  });

  const lecturerCount = allUsers.filter(u => u.role === 'lecturer').length;
  const adminCount = allUsers.filter(u => u.role === 'admin').length;
  const activeCount = allUsers.filter(u => (u.status || 'active') === 'active').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {actionSuccessMessage && (
        <div className="bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-md flex items-center justify-between text-xs sm:text-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="font-semibold">{actionSuccessMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccessMessage(null)}
            className="p-1 hover:bg-emerald-700 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-100">
            <Shield className="w-3.5 h-3.5" />
            <span>Phân Hệ Dành Riêng Cho Quản Trị Viên (Admin)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Quản Lý Tài Khoản Giảng Viên & Cán Bộ ĐHHP
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Tạo mới tài khoản giảng viên, cấp quyền mượn phòng thí nghiệm - thực hành và quản trị hồ sơ cán bộ trường Đại học Hải Phòng.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-sky-600 hover:bg-sky-700 text-white shadow-xs hover:shadow transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Thêm Giảng Viên Mới</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center border border-sky-100 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tổng Số Cán Bộ / GV</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{allUsers.length}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tài Khoản Giảng Viên</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{lecturerCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Đang Hoạt Động</p>
            <p className="text-xl font-bold text-emerald-700 mt-0.5">{activeCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center border border-rose-100 shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Quản Trị Viên Hệ Thống</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{adminCount}</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative col-span-1 sm:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo Tên giảng viên, Mã GV, Email hoặc Chuyên môn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9.5 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
        </div>

        <div>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-medium"
          >
            <option value="all">Tất cả Khoa / Đơn vị</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedRoleFilter}
            onChange={(e) => setSelectedRoleFilter(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-medium"
          >
            <option value="all">Tất cả vai trò ({allUsers.length})</option>
            <option value="lecturer">Giảng viên ({lecturerCount})</option>
            <option value="admin">Quản trị viên ({adminCount})</option>
          </select>
        </div>
      </div>

      {/* Users Table / Card Grid */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-sky-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span>Danh sách Cán bộ & Giảng viên</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-700">
              {filteredUsers.length} tài khoản
            </span>
          </h3>
          <span className="text-xs text-slate-400">Đại học Hải Phòng</span>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto border border-sky-100">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">Không tìm thấy tài khoản phù hợp</p>
            <p className="text-xs text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc lọc theo khoa khác.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Giảng viên / Cán bộ</th>
                  <th className="py-3 px-4">Mã Cán bộ</th>
                  <th className="py-3 px-4">Khoa / Đơn vị</th>
                  <th className="py-3 px-4">Liên hệ & Email</th>
                  <th className="py-3 px-4">Vai trò</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const userBookings = bookings.filter(b => b.userId === user.id || b.userCode === user.code);
                  const isLocked = user.status === 'locked';

                  return (
                    <tr key={user.id} className="hover:bg-sky-50/30 transition-colors">
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                            alt=""
                            className="w-9 h-9 rounded-full object-cover border border-sky-100 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-xs sm:text-sm">{user.name}</p>
                            {user.specialization && (
                              <p className="text-[11px] text-sky-700 font-medium">{user.specialization}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Code */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold px-2 py-1 bg-slate-100 text-slate-800 rounded-md border border-slate-200">
                          {user.code}
                        </span>
                      </td>

                      {/* Department */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-slate-700 font-medium max-w-xs truncate">
                          <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{user.department}</span>
                        </div>
                      </td>

                      {/* Email & Phone */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1 text-slate-600">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span className="font-mono text-[11px]">{user.email}</span>
                          </div>
                          {user.phone && (
                            <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{user.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        {user.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                            <Shield className="w-3 h-3" /> Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 border border-blue-200">
                            <GraduationCap className="w-3 h-3" /> Giảng viên
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <Lock className="w-2.5 h-2.5" /> Đã khóa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Hoạt động
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(user)}
                            title="Chỉnh sửa thông tin"
                            className="p-1.5 hover:bg-sky-100 text-slate-600 hover:text-sky-700 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleResetPassword(user)}
                            title="Đặt lại mật khẩu"
                            className="p-1.5 hover:bg-sky-100 text-slate-600 hover:text-sky-700 rounded-lg transition-colors cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(user)}
                            title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isLocked
                                ? 'hover:bg-emerald-100 text-amber-600 hover:text-emerald-700'
                                : 'hover:bg-amber-100 text-slate-600 hover:text-amber-700'
                            }`}
                          >
                            {isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          </button>

                          {user.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => setDeletingUserId(user.id)}
                              title="Xóa tài khoản"
                              className="p-1.5 hover:bg-rose-100 text-slate-600 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Thêm mới hoặc Sửa thông tin Giảng viên */}
      {(isAddModalOpen || editingUser) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-lg overflow-hidden animate-in zoom-in-95">
            {/* Header */}
            <div className="bg-white border-b border-sky-100 p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
                  {editingUser ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {editingUser ? 'Chỉnh Sửa Thông Tin Cán Bộ' : 'Thêm Mới Giảng Viên / Cán Bộ'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Cấp tài khoản đăng nhập và phân quyền sử dụng hệ thống phòng thực hành ĐHHP.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingUser(null);
                }}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body Form */}
            <form onSubmit={handleSaveUser} className="p-5 space-y-3.5 text-xs">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-2 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Row 1: Full name */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Họ và tên Giảng viên / Cán bộ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="VD: TS. Lê Hoàng Nam hoặc PGS.TS. Phạm Văn An"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-medium"
                  required
                />
              </div>

              {/* Row 2: Code & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Mã Cán bộ / GV <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="VD: GV-CNTT15"
                    value={formCode}
                    disabled={!!editingUser}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono font-bold disabled:bg-slate-100 disabled:text-slate-500"
                    required
                  />
                  {editingUser && (
                    <span className="text-[10px] text-slate-400">Mã cán bộ cố định không thể sửa</span>
                  )}
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Vai trò hệ thống <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-semibold"
                  >
                    <option value="lecturer">Giảng viên (Mượn phòng)</option>
                    <option value="admin">Quản trị viên (Admin)</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Email Trường ĐHHP <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="nam.lh@dhhp.edu.vn"
                    value={formEmail}
                    disabled={!!editingUser}
                    onChange={(e) => setFormEmail(e.target.value.toLowerCase())}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono disabled:bg-slate-100 disabled:text-slate-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Số điện thoại liên hệ</label>
                  <input
                    type="tel"
                    placeholder="VD: 0912.345.678"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Row 4: Department */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Khoa / Bộ môn trực thuộc <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formDept}
                  onChange={(e) => setFormDept(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-medium"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Row 5: Specialization */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">Chuyên môn giảng dạy / Nghiên cứu</label>
                <input
                  type="text"
                  placeholder="VD: Trí tuệ nhân tạo, Mạng máy tính, Vật lý quang học, Hóa phân tích..."
                  value={formSpecialization}
                  onChange={(e) => setFormSpecialization(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
              </div>

              {/* Initial Password Hint if new */}
              {!editingUser && (
                <div className="p-3 bg-sky-50/60 border border-sky-100 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
                  <KeyRound className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-800">Mật khẩu khởi tạo ban đầu: <span className="font-mono text-sky-700 font-bold">Dhhp@2026</span></p>
                    <p className="text-slate-500 mt-0.5">Giảng viên có thể đăng nhập ngay sau khi tài khoản được tạo.</p>
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingUser(null);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  {editingUser ? 'Lưu Thay Đổi' : 'Tạo Tài Khoản Giảng Viên'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Xác nhận xóa tài khoản */}
      {deletingUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-rose-100 w-full max-w-md p-6 text-center space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto border border-rose-100">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Xác Nhận Xóa Tài Khoản</h3>
              <p className="text-xs text-slate-500 mt-1">
                Bạn có chắc chắn muốn xóa tài khoản của cán bộ này khỏi hệ thống ĐHHP?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingUserId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Đặt lại mật khẩu */}
      {resetPwdUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-md p-6 text-center space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center mx-auto border border-sky-100">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Đặt Lại Mật Khẩu Khởi Tạo</h3>
              <p className="text-xs text-slate-500 mt-1">
                Mật khẩu mới của giảng viên <strong>{resetPwdUser.name}</strong> ({resetPwdUser.code}) đã được thiết lập về:
              </p>
              <div className="mt-3 p-3 bg-slate-100 rounded-xl font-mono text-sm font-bold text-sky-800 border border-slate-200">
                Dhhp@{new Date().getFullYear()}#Lab
              </div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setActionSuccessMessage(`Đã đặt lại mật khẩu cho giảng viên ${resetPwdUser.name}.`);
                  setResetPwdUser(null);
                  setTimeout(() => setActionSuccessMessage(null), 3000);
                }}
                className="px-6 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs cursor-pointer"
              >
                Đã hiểu & Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
