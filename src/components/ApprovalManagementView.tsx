import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { BookingRequest, SHIFTS } from '../types';
import confetti from 'canvas-confetti';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Calendar,
  Layers,
  ArrowRightLeft,
  Search,
  Filter,
  Shield,
  FileText,
  AlertTriangle,
  X,
  Send
} from 'lucide-react';

export const ApprovalManagementView: React.FC = () => {
  const {
    bookings,
    rooms,
    approveBooking,
    rejectBooking,
    reassignBooking,
    currentUser,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals for actions
  const [rejectingBooking, setRejectingBooking] = useState<BookingRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('Trùng lịch thi học kỳ toàn trường hoặc phòng bảo trì đột xuất');

  const [reassigningBooking, setReassigningBooking] = useState<BookingRequest | null>(null);
  const [targetNewRoomId, setTargetNewRoomId] = useState<string>('');
  const [reassignNote, setReassignNote] = useState('');

  // Filtered list
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchStatus = filterStatus === 'all' || b.status === filterStatus;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        b.bookingCode.toLowerCase().includes(q) ||
        b.userName.toLowerCase().includes(q) ||
        b.userCode.toLowerCase().includes(q) ||
        b.roomName.toLowerCase().includes(q) ||
        b.purposeDetail.toLowerCase().includes(q) ||
        b.subjectName?.toLowerCase().includes(q);

      return matchStatus && matchQuery;
    });
  }, [bookings, filterStatus, searchQuery]);

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const approvedCount = bookings.filter((b) => b.status === 'approved' || b.status === 'in_progress').length;
  const rejectedCount = bookings.filter((b) => b.status === 'rejected').length;

  const handleApprove = (bookingId: string) => {
    approveBooking(bookingId);
    confetti({
      particleCount: 50,
      spread: 50,
      origin: { y: 0.6 },
    });
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingBooking || !rejectReason.trim()) return;

    rejectBooking(rejectingBooking.id, rejectReason.trim());
    setRejectingBooking(null);
    setRejectReason('');
  };

  const handleConfirmReassign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassigningBooking || !targetNewRoomId) return;

    reassignBooking(reassigningBooking.id, targetNewRoomId, reassignNote);
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 },
    });
    setReassigningBooking(null);
    setTargetNewRoomId('');
  };

  const getPriorityLabel = (purpose: BookingRequest['purpose'], role: BookingRequest['userRole']) => {
    if (role === 'lecturer' || purpose === 'course_practice' || purpose === 'exam') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
          ƯU TIÊN 1: LỊCH CHÍNH KHÓA / GV
        </span>
      );
    }
    if (purpose === 'scientific_research') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
          ƯU TIÊN 2: ĐỀ TÀI NCKH
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
        ƯU TIÊN 3: HOẠT ĐỘNG KHÁC
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-sky-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-sky-700 uppercase tracking-wider">
              BAN QUẢN LÝ PHÒNG THỰC HÀNH & THIẾT BỊ
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mt-0.5">
            <CheckSquare className="w-6 h-6 text-sky-600" />
            Xét Duyệt Yêu Cầu Đăng Ký Mượn Phòng
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Quy trình phê duyệt, từ chối hoặc điều phối chuyển đổi phòng thực hành cho Cán bộ & Giảng viên ĐHHP.
          </p>
        </div>

        {currentUser.role !== 'admin' && (
          <div className="bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-amber-800 text-xs flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-600" />
            <span>Bạn đang xem với quyền xem. Chuyển sang <strong>Admin</strong> để phê duyệt/từ chối.</span>
          </div>
        )}
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white p-4 rounded-xl border border-sky-100 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Status Pill Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setFilterStatus('pending')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              filterStatus === 'pending'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Chờ Phê Duyệt ({pendingCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterStatus('approved')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              filterStatus === 'approved'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Đã Phê Duyệt ({approvedCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterStatus('rejected')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              filterStatus === 'rejected'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Đã Từ Chối ({rejectedCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              filterStatus === 'all'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất Cả ({bookings.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo mã, tên GV/SV..."
            className="w-full pl-9 pr-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 outline-none bg-white"
          />
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-sky-100 text-center">
            <CheckSquare className="w-12 h-12 text-sky-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-700 text-base">Không có yêu cầu nào trong danh mục này</h4>
            <p className="text-xs text-slate-400 mt-1">Các đơn đăng ký mới từ Giảng viên và Sinh viên sẽ hiển thị tại đây.</p>
          </div>
        ) : (
          filteredBookings.map((booking) => {
            const shiftInfo = SHIFTS.find((s) => s.id === booking.shift);

            return (
              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                {/* Left: Info */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-black text-sky-700 text-sm bg-sky-50 px-2.5 py-0.5 rounded-lg border border-sky-200">
                      {booking.bookingCode}
                    </span>
                    {getPriorityLabel(booking.purpose, booking.userRole)}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        booking.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : booking.status === 'in_progress'
                          ? 'bg-sky-100 text-sky-800'
                          : booking.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {booking.status === 'approved'
                        ? 'ĐÃ DUYỆT'
                        : booking.status === 'in_progress'
                        ? 'ĐANG THỰC HÀNH'
                        : booking.status === 'pending'
                        ? 'CHỜ DUYỆT'
                        : 'BỊ TỪ CHỐI'}
                    </span>
                    <span className="text-[11px] text-slate-400">Gửi lúc: {booking.createdAt}</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-tight">
                      {booking.purposeDetail}
                    </h3>
                    <p className="text-xs font-semibold text-sky-700 mt-0.5">
                      {booking.roomName}
                    </p>
                  </div>

                  {/* Metadata grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-sky-50/40 p-3 rounded-xl border border-sky-100">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Người yêu cầu:</span>
                      <strong className="text-slate-800">{booking.userName}</strong>
                      <span className="text-[11px] text-slate-500 block">({booking.userCode})</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[11px]">Lớp / Khoa:</span>
                      <strong className="text-slate-800">{booking.className || booking.userDepartment}</strong>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[11px]">Thời gian ca học:</span>
                      <strong className="text-slate-800">{booking.date}</strong>
                      <span className="text-[11px] text-sky-700 block font-medium">{shiftInfo?.name} ({shiftInfo?.timeRange})</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[11px]">Số lượng SV:</span>
                      <strong className="text-slate-800">{booking.attendeesCount} người</strong>
                    </div>
                  </div>

                  {/* Special notes */}
                  {(booking.specialEquipmentRequests || booking.softwareRequests || booking.rejectedReason || booking.adminNote) && (
                    <div className="space-y-1 text-xs">
                      {booking.specialEquipmentRequests && (
                        <div className="text-slate-700 bg-sky-50/70 p-2 rounded-lg border border-sky-200/60">
                          <span className="font-semibold text-sky-900">Mượn thêm thiết bị:</span> {booking.specialEquipmentRequests}
                        </div>
                      )}
                      {booking.softwareRequests && (
                        <div className="text-slate-700 bg-slate-100 p-2 rounded-lg">
                          <span className="font-semibold text-slate-800">Yêu cầu phần mềm:</span> {booking.softwareRequests}
                        </div>
                      )}
                      {booking.rejectedReason && (
                        <div className="text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-200">
                          <span className="font-semibold">Lý do từ chối:</span> {booking.rejectedReason}
                        </div>
                      )}
                      {booking.adminNote && (
                        <div className="text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                          <span className="font-semibold">Ghi chú duyệt:</span> {booking.adminNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex lg:flex-col items-center justify-end gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  {booking.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApprove(booking.id)}
                        className="flex-1 lg:flex-none w-full px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Phê Duyệt</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setReassigningBooking(booking);
                          setTargetNewRoomId(rooms.find((r) => r.id !== booking.roomId)?.id || '');
                        }}
                        className="flex-1 lg:flex-none w-full px-3 py-2 rounded-xl text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>Đổi Phòng</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRejectingBooking(booking)}
                        className="flex-1 lg:flex-none w-full px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Từ Chối</span>
                      </button>
                    </>
                  ) : booking.status === 'approved' ? (
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 block">Duyệt bởi: {booking.approvedBy}</span>
                      <span className="text-[10px] text-slate-400 block">{booking.approvedAt}</span>
                    </div>
                  ) : (
                    <div className="text-right">
                      <span className="text-[11px] text-rose-600 font-semibold block">Đã từ chối đơn</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Reject Modal */}
      {rejectingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-rose-600 text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Từ Chối Yêu Cầu Đăng Ký Phòng
              </h3>
              <button
                type="button"
                onClick={() => setRejectingBooking(null)}
                className="p-1 text-white hover:bg-white/10 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="p-5 space-y-4 text-xs">
              <div>
                <span className="text-slate-500 block">Đơn đặt phòng:</span>
                <strong className="text-slate-900">{rejectingBooking.bookingCode} - {rejectingBooking.userName}</strong>
                <p className="text-slate-600 mt-0.5">{rejectingBooking.roomName} ({rejectingBooking.date})</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nhập lý do từ chối (để gửi thông báo cho người đăng ký): *
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full p-2.5 border border-sky-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-rose-500 bg-white"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setRejectingBooking(null)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                >
                  Xác Nhận Từ Chối
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reassign Room Modal */}
      {reassigningBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-white border-b border-sky-100 p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-sky-600" />
                Điều Phối Chuyển Sang Phòng Khác
              </h3>
              <button
                type="button"
                onClick={() => setReassigningBooking(null)}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-sky-50 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmReassign} className="p-5 space-y-4 text-xs">
              <div>
                <span className="text-slate-500 block">Đơn của:</span>
                <strong className="text-slate-900">{reassigningBooking.userName} ({reassigningBooking.userCode})</strong>
                <p className="text-slate-600 mt-0.5">Phòng ban đầu: {reassigningBooking.roomName}</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Chọn phòng mới thay thế: *
                </label>
                <select
                  value={targetNewRoomId}
                  onChange={(e) => setTargetNewRoomId(e.target.value)}
                  className="w-full p-2.5 border border-sky-200 rounded-lg text-slate-900 font-semibold bg-white focus:ring-2 focus:ring-sky-500"
                >
                  {rooms
                    .filter((r) => r.id !== reassigningBooking.roomId && r.status !== 'maintenance')
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.code} - {r.name} ({r.capacity} máy - {r.building})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Ghi chú điều phối (tùy chọn):
                </label>
                <input
                  type="text"
                  value={reassignNote}
                  onChange={(e) => setReassignNote(e.target.value)}
                  placeholder="VD: Chuyển sang phòng lớn hơn có đầy đủ máy chiếu..."
                  className="w-full p-2.5 border border-sky-200 rounded-lg focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReassigningBooking(null)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
                >
                  Chuyển Phòng & Phê Duyệt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
