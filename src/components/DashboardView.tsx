import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { SHIFTS } from '../types';
import { getFormattedDate } from '../data/mockData';
import {
  LayoutGrid,
  School,
  Calendar,
  CheckSquare,
  Clock,
  PlusCircle,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Users,
  Shield,
  GraduationCap,
  UserCheck,
  Search,
  Activity,
  Layers,
  BookmarkCheck,
  BarChart3
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    currentUser,
    rooms,
    bookings,
    openBookingModal,
    setCurrentTab,
    checkInBooking,
  } = useApp();

  const todayStr = getFormattedDate(0);

  // Today's bookings
  const todayBookings = useMemo(() => {
    return bookings.filter(
      (b) => b.date === todayStr && b.status !== 'cancelled' && b.status !== 'rejected'
    );
  }, [bookings, todayStr]);

  const pendingBookings = useMemo(() => {
    return bookings.filter((b) => b.status === 'pending');
  }, [bookings]);

  const availableRoomsCount = rooms.filter((r) => r.status === 'available').length;
  const inUseRoomsCount = rooms.filter((r) => r.status === 'in_use').length;
  const maintenanceRoomsCount = rooms.filter((r) => r.status === 'maintenance').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner - Clean White & Ocean Blue Style */}
      <div className="relative overflow-hidden rounded-2xl bg-white text-slate-800 p-6 sm:p-8 shadow-xs border border-sky-100">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-sky-100/50 to-blue-50/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-xs font-semibold text-sky-700 border border-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              <span>Hệ thống Quản lý Cơ sở Vật chất • ĐH Hải Phòng</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Xin chào, <span className="text-sky-700">{currentUser.name}</span>!
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Chào mừng bạn đến với Cổng đăng ký và điều phối phòng thực hành, phòng thí nghiệm chuyên ngành của Trường Đại học Hải Phòng.
              {currentUser.role === 'admin' && ' Bạn đang có quyền quản trị và xét duyệt các đơn đăng ký mượn phòng trên toàn trường.'}
              {currentUser.role === 'lecturer' && ' Bạn có thể đăng ký lịch dạy thực hành học phần chính khóa, NCKH hoặc lặp lại theo tuần.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-white" />
                <span>Đăng Ký Mượn Phòng Ngay</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentTab('timetable')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 transition-all cursor-pointer shadow-2xs"
              >
                <Calendar className="w-4 h-4 text-sky-600" />
                <span>Xem Thời Khóa Biểu Tuần</span>
              </button>
            </div>
          </div>

          {/* Quick Real-Time Room Status Capsule - White & Ocean Blue */}
          <div className="bg-sky-50/60 rounded-2xl p-4 border border-sky-200/80 space-y-3 min-w-[240px]">
            <span className="text-xs font-bold text-sky-800 uppercase tracking-wider block flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-600" />
              Trạng thái phòng hôm nay:
            </span>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span>Sẵn sàng sử dụng</span>
                </span>
                <strong className="text-sm font-bold text-slate-900">{availableRoomsCount} phòng</strong>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                  <span>Đang có lớp học</span>
                </span>
                <strong className="text-sm font-bold text-slate-900">{inUseRoomsCount} phòng</strong>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span>Đang bảo trì</span>
                </span>
                <strong className="text-sm font-bold text-slate-900">{maintenanceRoomsCount} phòng</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Notification Banner for Pending Items */}
      {currentUser.role === 'admin' && pendingBookings.length > 0 && (
        <div className="p-4 rounded-xl bg-white border border-sky-200 text-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {pendingBookings.length}
            </div>
            <div>
              <p className="font-bold text-xs sm:text-sm text-slate-900">
                Có {pendingBookings.length} yêu cầu đăng ký phòng mới đang chờ bạn phê duyệt!
              </p>
              <p className="text-xs text-sky-700">
                Gần nhất: {pendingBookings[0].userName} - {pendingBookings[0].roomName} ({pendingBookings[0].date})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentTab('approvals')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer self-start sm:self-center flex items-center gap-1.5"
          >
            <span>Xử Lý Ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quick Action Navigation Grid */}
      <div className={`grid grid-cols-2 ${currentUser.role === 'admin' ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-3`}>
        <button
          type="button"
          onClick={() => setCurrentTab('timetable')}
          className="p-4 bg-white rounded-2xl border border-sky-100 hover:border-sky-300 hover:shadow-xs transition-all text-left group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform border border-sky-100">
            <Calendar className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Thời Khóa Biểu</h4>
          <p className="text-[11px] text-slate-500 mt-0.5">Tra cứu lịch phòng theo tuần</p>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('rooms')}
          className="p-4 bg-white rounded-2xl border border-sky-100 hover:border-sky-300 hover:shadow-xs transition-all text-left group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform border border-sky-100">
            <School className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Danh Mục Phòng</h4>
          <p className="text-[11px] text-slate-500 mt-0.5">{rooms.length} phòng máy & thí nghiệm</p>
        </button>

        {currentUser.role === 'admin' ? (
          <>
            <button
              type="button"
              onClick={() => setCurrentTab('approvals')}
              className="p-4 bg-white rounded-2xl border border-sky-100 hover:border-sky-300 hover:shadow-xs transition-all text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform border border-sky-100">
                <CheckSquare className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Duyệt Đặt Phòng</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">{pendingBookings.length} yêu cầu chờ duyệt</p>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('users')}
              className="p-4 bg-white rounded-2xl border border-sky-100 hover:border-sky-300 hover:shadow-xs transition-all text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform border border-sky-100">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Quản Lý Tài Khoản</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Thêm & cấp quyền Giảng viên</p>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('reports')}
              className="p-4 bg-white rounded-2xl border border-sky-100 hover:border-sky-300 hover:shadow-xs transition-all text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform border border-sky-100">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Báo Cáo Tần Suất</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Thống kê hiệu suất khai thác</p>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setCurrentTab('my-bookings')}
              className="p-4 bg-white rounded-2xl border border-sky-100 hover:border-sky-300 hover:shadow-xs transition-all text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform border border-sky-100">
                <BookmarkCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Phiếu Mượn Của Tôi</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Quản lý & mã QR nhận phòng</p>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('history')}
              className="p-4 bg-white rounded-2xl border border-sky-100 hover:border-sky-300 hover:shadow-xs transition-all text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform border border-sky-100">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Nhật Ký Mượn/Trả</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Lịch sử bàn giao & sử dụng</p>
            </button>
          </>
        )}
      </div>

      {/* Main Grid: Today's Schedule & Quick Available Rooms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-sky-100 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-sky-600" />
                Lịch Thực Hành Hôm Nay ({todayStr})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Danh sách các ca học đang và sắp diễn ra trong ngày tại các phòng máy ĐHHP.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCurrentTab('timetable')}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
            >
              Xem cả tuần →
            </button>
          </div>

          <div className="space-y-3">
            {todayBookings.length === 0 ? (
              <div className="p-8 text-center bg-slate-50/70 rounded-xl border border-slate-200 text-slate-400 text-xs">
                Hôm nay chưa có lịch thực hành nào được đăng ký.
              </div>
            ) : (
              todayBookings.map((b) => {
                const shiftInfo = SHIFTS.find((s) => s.id === b.shift);

                return (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-xl border border-sky-100 bg-white hover:border-sky-200 hover:shadow-2xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sky-900">{b.roomName}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                          {shiftInfo?.name} ({shiftInfo?.timeRange})
                        </span>
                      </div>
                      <p className="font-semibold text-slate-800">{b.purposeDetail}</p>
                      <p className="text-slate-500 text-[11px]">
                        Giảng viên/Người mượn: <strong>{b.userName}</strong> • {b.className || 'Sinh viên'} ({b.attendeesCount} SV)
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          b.status === 'in_progress'
                            ? 'bg-sky-100 text-sky-800 animate-pulse'
                            : b.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.status === 'in_progress' ? 'Đang thực hành' : b.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}
                      </span>

                      {b.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => checkInBooking(b.id)}
                          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs cursor-pointer shadow-xs"
                        >
                          Check-in
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Featured Available Rooms (1 col) */}
        <div className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <School className="w-5 h-5 text-sky-600" />
              Phòng Đang Sẵn Sàng
            </h3>
            <button
              type="button"
              onClick={() => setCurrentTab('rooms')}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
            >
              Xem tất cả →
            </button>
          </div>

          <div className="space-y-2.5">
            {rooms.slice(0, 4).map((room) => (
              <div
                key={room.id}
                className="p-3 rounded-xl border border-sky-100 hover:border-sky-200 bg-white hover:bg-sky-50/30 transition-all flex items-center justify-between text-xs"
              >
                <div className="overflow-hidden pr-2">
                  <div className="flex items-center gap-2">
                    <strong className="text-slate-900 font-bold">{room.code}</strong>
                    <span className="text-[10px] text-slate-500">({room.capacity} chỗ)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 truncate">{room.name}</p>
                  <span className="text-[10px] text-slate-400">{room.building}</span>
                </div>

                <button
                  type="button"
                  onClick={() => openBookingModal(room.id)}
                  disabled={room.status === 'maintenance'}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white transition-colors shrink-0 cursor-pointer disabled:opacity-40 border border-sky-200"
                >
                  Đặt
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
