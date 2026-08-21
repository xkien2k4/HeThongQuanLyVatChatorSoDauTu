import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { BookingRequest, SHIFTS, UsageLog } from '../types';
import confetti from 'canvas-confetti';
import {
  BookmarkCheck,
  QrCode,
  CheckCircle2,
  Clock,
  Printer,
  Ban,
  Calendar,
  Layers,
  Sparkles,
  School,
  AlertCircle,
  X,
  FileCheck,
  ArrowRight
} from 'lucide-react';

export const MyBookingsView: React.FC = () => {
  const {
    bookings,
    currentUser,
    cancelBooking,
    checkInBooking,
    checkOutBooking,
    openBookingModal,
  } = useApp();

  const [qrModalBooking, setQrModalBooking] = useState<BookingRequest | null>(null);
  const [checkoutModalBooking, setCheckoutModalBooking] = useState<BookingRequest | null>(null);
  const [printModalBooking, setPrintModalBooking] = useState<BookingRequest | null>(null);

  // Check-out form state
  const [deviceReport, setDeviceReport] = useState('Bàn giao đầy đủ số lượng máy, thiết bị hoạt động tốt, phòng sạch sẽ.');
  const [equipmentCondition, setEquipmentCondition] = useState<UsageLog['equipmentCondition']>('Tốt / Bình thường');

  // Filter user bookings or all if admin
  const userBookings = useMemo(() => {
    if (currentUser.role === 'admin') {
      return bookings;
    }
    return bookings.filter((b) => b.userId === currentUser.id);
  }, [bookings, currentUser]);

  const handleDoCheckIn = (bookingId: string) => {
    checkInBooking(bookingId);
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  const handleDoCheckOut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutModalBooking) return;

    checkOutBooking(checkoutModalBooking.id, deviceReport, equipmentCondition);
    setCheckoutModalBooking(null);
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-sky-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-sky-700 uppercase tracking-wider">
              QUẢN LÝ LỊCH CÁ NHÂN
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mt-0.5">
            <BookmarkCheck className="w-6 h-6 text-sky-600" />
            Phiếu Mượn & Lịch Đăng Ký Của Tôi
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Theo dõi tiến độ duyệt, check-in nhận phòng bằng mã QR và thực hiện thủ tục bàn giao kết thúc giờ học.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openBookingModal()}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer self-start sm:self-center flex items-center gap-1.5"
        >
          <span>+ Đăng Ký Buổi Mới</span>
        </button>
      </div>

      {/* Bookings List */}
      {userBookings.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-sky-100 text-center">
          <BookmarkCheck className="w-12 h-12 text-sky-300 mx-auto mb-3" />
          <h4 className="font-bold text-slate-700 text-base">Bạn chưa có phiếu mượn phòng nào</h4>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Hãy gửi yêu cầu đăng ký phòng thực hành để phục vụ việc học tập, nghiên cứu hoặc giảng dạy.
          </p>
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 text-white cursor-pointer"
          >
            Tạo Đơn Đăng Ký Ngay
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userBookings.map((b) => {
            const shiftInfo = SHIFTS.find((s) => s.id === b.shift);

            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all space-y-4"
              >
                <div>
                  {/* Top Bar: Code & Status */}
                  <div className="flex items-center justify-between gap-2 border-b border-sky-100 pb-3">
                    <span className="font-mono font-bold text-xs text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                      {b.bookingCode}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        b.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'in_progress'
                          ? 'bg-sky-100 text-sky-800 animate-pulse'
                          : b.status === 'completed'
                          ? 'bg-slate-100 text-slate-700'
                          : b.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {b.status === 'approved'
                        ? 'ĐÃ DUYỆT'
                        : b.status === 'in_progress'
                        ? 'ĐANG THỰC HÀNH'
                        : b.status === 'completed'
                        ? 'ĐÃ HOÀN THÀNH'
                        : b.status === 'pending'
                        ? 'CHỜ DUYỆT'
                        : 'ĐÃ HỦY / TỪ CHỐI'}
                    </span>
                  </div>

                  {/* Room & Purpose */}
                  <div className="mt-3">
                    <h3 className="font-bold text-base text-slate-900 leading-tight">
                      {b.roomName}
                    </h3>
                    <p className="text-xs font-semibold text-sky-700 mt-1">
                      {b.subjectName || b.purposeDetail}
                    </p>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-sky-50/40 p-2.5 rounded-xl border border-sky-100 mt-3">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Ngày thực hành:</span>
                      <strong className="text-slate-800">{b.date}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Ca học:</span>
                      <strong className="text-slate-800">{shiftInfo?.name} ({shiftInfo?.timeRange})</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Lớp / Số SV:</span>
                      <span className="text-slate-800">{b.className || 'Sinh viên'} ({b.attendeesCount} SV)</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Mục đích:</span>
                      <span className="text-slate-800 truncate block">{b.purposeDetail}</span>
                    </div>
                  </div>

                  {b.adminNote && (
                    <div className="mt-2 text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                      <strong>Ghi chú từ BQL:</strong> {b.adminNote}
                    </div>
                  )}

                  {b.rejectedReason && (
                    <div className="mt-2 text-[11px] text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-200">
                      <strong>Lý do từ chối:</strong> {b.rejectedReason}
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-sky-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {/* QR Code Button */}
                    {(b.status === 'approved' || b.status === 'in_progress') && (
                      <button
                        type="button"
                        onClick={() => setQrModalBooking(b)}
                        className="px-2.5 py-1.5 rounded-lg border border-sky-200 hover:bg-sky-50 text-sky-700 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                        title="Mã QR Nhận phòng"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Mã QR</span>
                      </button>
                    )}

                    {/* Print Voucher */}
                    <button
                      type="button"
                      onClick={() => setPrintModalBooking(b)}
                      className="p-1.5 rounded-lg border border-sky-200 hover:bg-sky-50 text-slate-600 text-xs cursor-pointer"
                      title="In phiếu mượn"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Action buttons depending on state */}
                    {b.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleDoCheckIn(b.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Check-in Nhận Phòng</span>
                      </button>
                    )}

                    {b.status === 'in_progress' && (
                      <button
                        type="button"
                        onClick={() => setCheckoutModalBooking(b)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>Bàn Giao & Trả Phòng</span>
                      </button>
                    )}

                    {b.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => cancelBooking(b.id)}
                        className="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-medium text-xs cursor-pointer"
                      >
                        Hủy yêu cầu
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QR Code Modal for Lab Door Check-in */}
      {qrModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-sm overflow-hidden text-center animate-in zoom-in-95">
            <div className="bg-white border-b border-sky-100 p-4">
              <span className="text-[10px] text-sky-700 font-bold uppercase tracking-wider">
                TRƯỜNG ĐẠI HỌC HẢI PHÒNG
              </span>
              <h3 className="font-bold text-base text-slate-900">Thẻ Check-in Mở Khóa Phòng Lab</h3>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="w-48 h-48 mx-auto bg-sky-50/50 border-2 border-dashed border-sky-200 rounded-2xl p-3 flex flex-col items-center justify-center relative">
                {/* Simulated Real QR Matrix */}
                <div className="grid grid-cols-6 gap-1.5 p-2 bg-white rounded-lg shadow-xs border border-sky-100">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-4 h-4 rounded-xs ${
                        (i % 2 === 0 && i % 3 === 0) || i === 0 || i === 5 || i === 30 || i === 35 || i === 14 || i === 21
                          ? 'bg-sky-700'
                          : 'bg-sky-100'
                      }`}
                    ></div>
                  ))}
                </div>
                <span className="text-[10px] font-mono text-slate-500 mt-2 font-bold">{qrModalBooking.bookingCode}</span>
              </div>

              <div className="bg-sky-50/60 p-3 rounded-xl border border-sky-100 text-left space-y-1">
                <p className="font-bold text-sky-800 text-sm">{qrModalBooking.roomName}</p>
                <p className="text-slate-700">Người mượn: <strong>{qrModalBooking.userName}</strong> ({qrModalBooking.userCode})</p>
                <p className="text-slate-600">Thời gian: {qrModalBooking.date} • {SHIFTS.find((s) => s.id === qrModalBooking.shift)?.name}</p>
              </div>

              <p className="text-[11px] text-slate-500">
                Đưa mã QR này lại gần đầu đọc thông minh tại cửa phòng thực hành hoặc gặp cán bộ trực phòng máy để nhận chìa khóa.
              </p>
            </div>

            <div className="bg-slate-50/70 p-3 border-t border-sky-100 flex justify-center">
              <button
                type="button"
                onClick={() => setQrModalBooking(null)}
                className="px-6 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Check-out & Handover Modal */}
      {checkoutModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-white border-b border-sky-100 p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                Biên Bản Bàn Giao & Trả Phòng Thực Hành
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutModalBooking(null)}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-sky-50 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDoCheckOut} className="p-5 space-y-4 text-xs">
              <div className="bg-sky-50/40 p-3 rounded-xl border border-sky-100 space-y-1">
                <p className="font-bold text-slate-900">{checkoutModalBooking.roomName}</p>
                <p className="text-slate-600">Buổi thực hành: {checkoutModalBooking.purposeDetail}</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Đánh giá tình trạng thiết bị sau buổi học: *
                </label>
                <select
                  value={equipmentCondition}
                  onChange={(e) => setEquipmentCondition(e.target.value as UsageLog['equipmentCondition'])}
                  className="w-full p-2 border border-sky-200 rounded-lg text-slate-800 font-semibold bg-white focus:ring-2 focus:ring-sky-500"
                >
                  <option value="Tốt / Bình thường">Tốt / Đầy đủ / Bình thường</option>
                  <option value="Có sự cố nhỏ">Có sự cố nhỏ (1 máy hỏng chuột / bàn phím)</option>
                  <option value="Hỏng hóc cần sửa chữa">Hỏng hóc cần kỹ thuật viên sửa chữa</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Ghi chú bàn giao & vệ sinh phòng:
                </label>
                <textarea
                  rows={3}
                  value={deviceReport}
                  onChange={(e) => setDeviceReport(e.target.value)}
                  className="w-full p-2.5 border border-sky-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setCheckoutModalBooking(null)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Hoàn Tất Bàn Giao
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Voucher Modal */}
      {printModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-xl overflow-hidden animate-in zoom-in-95">
            <div className="p-8 space-y-6 text-xs text-slate-900 bg-white">
              {/* University Letterhead */}
              <div className="text-center border-b-2 border-slate-900 pb-4">
                <p className="font-bold text-xs uppercase tracking-wider">UBND THÀNH PHỐ HẢI PHÒNG</p>
                <h2 className="font-black text-base uppercase text-sky-800">TRƯỜNG ĐẠI HỌC HẢI PHÒNG</h2>
                <p className="text-[11px] italic">Số 171 Phan Đăng Lưu, Kiến An, Hải Phòng</p>
                <div className="mt-3">
                  <h3 className="font-bold text-lg uppercase tracking-wide">
                    PHIẾU MƯỢN PHÒNG THỰC HÀNH - THÍ NGHIỆM
                  </h3>
                  <p className="font-mono text-xs text-slate-600">Số: {printModalBooking.bookingCode}</p>
                </div>
              </div>

              {/* Form specs */}
              <div className="space-y-2.5">
                <div className="flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="font-semibold text-slate-600">Họ và tên người mượn:</span>
                  <strong className="text-slate-900">{printModalBooking.userName}</strong>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="font-semibold text-slate-600">Mã cán bộ / Mã SV:</span>
                  <span className="font-mono font-bold">{printModalBooking.userCode}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="font-semibold text-slate-600">Đơn vị công tác / Lớp:</span>
                  <span>{printModalBooking.className || printModalBooking.userDepartment}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="font-semibold text-slate-600">Phòng thực hành mượn:</span>
                  <strong className="text-sky-800">{printModalBooking.roomName}</strong>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="font-semibold text-slate-600">Ngày & Ca sử dụng:</span>
                  <strong>
                    {printModalBooking.date} ({SHIFTS.find((s) => s.id === printModalBooking.shift)?.name} - {SHIFTS.find((s) => s.id === printModalBooking.shift)?.timeRange})
                  </strong>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="font-semibold text-slate-600">Mục đích sử dụng:</span>
                  <span>{printModalBooking.purposeDetail}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="font-semibold text-slate-600">Số lượng sinh viên tham gia:</span>
                  <span>{printModalBooking.attendeesCount} người</span>
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 text-center pt-6 gap-6">
                <div>
                  <p className="font-bold">NGƯỜI ĐĂNG KÝ MƯỢN</p>
                  <p className="text-[10px] text-slate-400 italic">(Ký và ghi rõ họ tên)</p>
                  <div className="h-16 flex items-end justify-center font-bold text-slate-800">
                    {printModalBooking.userName}
                  </div>
                </div>

                <div>
                  <p className="font-bold">BAN QUẢN LÝ PHÒNG MÁY</p>
                  <p className="text-[10px] text-slate-400 italic">(Xác nhận phê duyệt)</p>
                  <div className="h-16 flex items-end justify-center font-bold text-emerald-800">
                    {printModalBooking.approvedBy || 'ThS. Hoàng Quốc Bảo'}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/80 p-4 border-t border-sky-100 flex justify-between items-center">
              <span className="text-[11px] text-slate-500">Mẫu in phiếu chuẩn ĐHHP - 2026</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPrintModalBooking(null)}
                  className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-200 font-medium cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                  className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In Phiếu Này</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
