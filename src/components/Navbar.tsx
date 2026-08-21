import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { DhhpLogo } from './DhhpLogo';
import {
  School,
  Calendar,
  LayoutGrid,
  CheckSquare,
  Clock,
  BarChart3,
  BookmarkCheck,
  Bell,
  LogOut,
  UserCheck,
  PlusCircle,
  Shield,
  GraduationCap,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  RotateCcw,
  Users
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    switchRole,
    currentTab,
    setCurrentTab,
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    openBookingModal,
    setIsLoginModalOpen,
    bookings,
    resetAllData
  } = useApp();

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const pendingApprovalsCount = bookings.filter((b) => b.status === 'pending').length;

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <Shield className="w-3 h-3" /> Quản trị viên
          </span>
        );
      case 'lecturer':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <GraduationCap className="w-3 h-3" /> Giảng viên
          </span>
        );
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutGrid },
    { id: 'timetable', label: 'Lịch phòng / TKB', icon: Calendar },
    { id: 'rooms', label: 'Danh mục phòng', icon: School },
    ...(currentUser.role === 'admin'
      ? [
          {
            id: 'approvals',
            label: 'Duyệt đặt phòng',
            icon: CheckSquare,
            badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
          },
          {
            id: 'users',
            label: 'Quản lý tài khoản',
            icon: Users,
          },
        ]
      : []),
    { id: 'my-bookings', label: 'Phiếu mượn của tôi', icon: BookmarkCheck },
    { id: 'history', label: 'Nhật ký mượn/trả', icon: Clock },
    ...(currentUser.role === 'admin'
      ? [{ id: 'reports', label: 'Báo cáo khai thác', icon: BarChart3 }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-sky-100 shadow-xs">
      {/* Top Banner with University Crest & Branding - White & Ocean Blue Style */}
      <div className="bg-white border-b border-sky-100 px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Logo & University Title */}
          <div className="flex items-center gap-3">
            <DhhpLogo className="w-11 h-11" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] tracking-wider uppercase text-sky-700 font-bold">
                  TRƯỜNG ĐẠI HỌC HẢI PHÒNG • HAI PHONG UNIVERSITY
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                Hệ Thống Đăng Ký & Quản Lý Phòng Thực Hành
              </h1>
            </div>
          </div>

          {/* Action Area */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Prominent Booking Action Button - Ocean Blue */}
            <button
              type="button"
              onClick={() => openBookingModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-white" />
              <span>Đăng Ký Phòng</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar & User Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-2">
          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentTab(item.id as any)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all relative cursor-pointer ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 font-bold border-b-2 border-sky-600 shadow-2xs'
                      : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons: Notifications & User Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 relative cursor-pointer"
                title="Thông báo"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 text-sm">Thông báo hệ thống</span>
                      {unreadNotificationsCount > 0 && (
                        <span className="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-medium">
                          {unreadNotificationsCount} mới
                        </span>
                      )}
                    </div>
                    {unreadNotificationsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsAsRead()}
                        className="text-xs text-[#003B73] hover:underline cursor-pointer"
                      >
                        Đã đọc tất cả
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">Chưa có thông báo nào</div>
                    ) : (
                      notifications.slice(0, 8).map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markNotificationAsRead(notif.id)}
                          className={`p-3 text-xs transition-colors cursor-pointer hover:bg-slate-50 flex gap-2.5 items-start ${
                            !notif.isRead ? 'bg-blue-50/60' : ''
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {notif.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : notif.type === 'warning' ? (
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                            ) : notif.type === 'danger' ? (
                              <AlertTriangle className="w-4 h-4 text-rose-600" />
                            ) : (
                              <Info className="w-4 h-4 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-slate-800 leading-tight">{notif.title}</p>
                            <p className="text-slate-600 mt-1 leading-normal">{notif.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1.5 block">{notif.createdAt}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Current User Card & Switcher Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200"
              >
                <img
                  src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-300"
                />
                <div className="text-left hidden md:block">
                  <div className="text-xs font-semibold text-slate-800 truncate max-w-[130px]">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate max-w-[130px]">
                    {currentUser.code}
                  </div>
                </div>
              </button>

              {/* User Dropdown */}
              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <img
                        src={currentUser.avatar}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-100"
                      />
                      <div className="overflow-hidden">
                        <p className="font-semibold text-slate-800 text-sm truncate">{currentUser.name}</p>
                        <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                        <div className="mt-1">{getRoleBadge(currentUser.role)}</div>
                      </div>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                      <span className="font-medium text-slate-700">Đơn vị:</span> {currentUser.department}
                    </div>
                  </div>

                  <div className="p-2 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserDropdown(false);
                        setIsLoginModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 text-left cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4 text-blue-600" />
                      <span>Đăng nhập tài khoản khác (GV / Admin)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        resetAllData();
                        setShowUserDropdown(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-amber-700 hover:bg-amber-50 text-left cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-amber-600" />
                      <span>Đặt lại dữ liệu mẫu (Reset Data)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserDropdown(false);
                        setIsLoginModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>Đổi phiên làm việc / Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
