import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ShiftTime, SHIFTS, BookingPurpose } from '../types';
import { getFormattedDate } from '../data/mockData';
import confetti from 'canvas-confetti';
import {
  X,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Clock,
  School,
  Users,
  Cpu,
  FileText,
  Sparkles,
  ArrowRight,
  Repeat,
  ShieldAlert,
  Info
} from 'lucide-react';

export const BookingFormModal: React.FC = () => {
  const {
    isBookingModalOpen,
    closeBookingModal,
    bookingModalPreFill,
    rooms,
    createBooking,
    currentUser,
    checkConflict,
  } = useApp();

  const [roomId, setRoomId] = useState<string>('');
  const [purpose, setPurpose] = useState<BookingPurpose>('course_practice');
  const [purposeDetail, setPurposeDetail] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [className, setClassName] = useState('');
  const [date, setDate] = useState<string>(getFormattedDate(0));
  const [shift, setShift] = useState<ShiftTime>('ca_1');
  const [attendeesCount, setAttendeesCount] = useState<number>(30);
  const [specialEquipmentRequests, setSpecialEquipmentRequests] = useState('');
  const [softwareRequests, setSoftwareRequests] = useState('');
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringWeeksCount, setRecurringWeeksCount] = useState(4);
  const [formError, setFormError] = useState('');

  // Sync pre-fill data when opened
  useEffect(() => {
    if (isBookingModalOpen) {
      if (bookingModalPreFill.roomId) {
        setRoomId(bookingModalPreFill.roomId);
      } else if (rooms.length > 0) {
        setRoomId(rooms[0].id);
      }

      if (bookingModalPreFill.date) {
        setDate(bookingModalPreFill.date);
      } else {
        setDate(getFormattedDate(0));
      }

      if (bookingModalPreFill.shift) {
        setShift(bookingModalPreFill.shift);
      } else {
        setShift('ca_1');
      }

      // Default purpose based on role
      if (currentUser.role === 'lecturer') {
        setPurpose('course_practice');
        setPurposeDetail('Thực hành môn học theo thời khóa biểu học kỳ');
        setSubjectName('Lập trình Hướng đối tượng / Java');
        setClassName('Lớp K22-CNTT1');
        setAttendeesCount(35);
      } else {
        setPurpose('exam');
        setPurposeDetail('Tổ chức thi kết thúc học phần / Đánh giá kỹ năng');
        setAttendeesCount(40);
      }

      setFormError('');
    }
  }, [isBookingModalOpen, bookingModalPreFill, rooms, currentUser]);

  // Real-time conflict check
  const conflictResult = useMemo(() => {
    if (!roomId || !date || !shift) {
      return { hasConflict: false, alternativeRooms: [] };
    }
    return checkConflict(roomId, date, shift);
  }, [roomId, date, shift, checkConflict]);

  if (!isBookingModalOpen) return null;

  const selectedRoom = rooms.find((r) => r.id === roomId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!roomId) {
      setFormError('Vui lòng chọn phòng thực hành!');
      return;
    }
    if (!purposeDetail.trim()) {
      setFormError('Vui lòng nhập chi tiết nội dung / mục đích sử dụng!');
      return;
    }
    if (attendeesCount <= 0) {
      setFormError('Số lượng người tham gia phải lớn hơn 0!');
      return;
    }
    if (selectedRoom && attendeesCount > selectedRoom.capacity) {
      setFormError(`Số lượng người tham gia (${attendeesCount}) vượt quá sức chứa tối đa của phòng (${selectedRoom.capacity} chỗ)!`);
      return;
    }
    if (conflictResult.hasConflict) {
      setFormError('Phòng đã bị trùng lịch! Vui lòng chọn ca học khác hoặc chuyển sang phòng trống gợi ý.');
      return;
    }

    const res = createBooking({
      roomId,
      purpose,
      purposeDetail,
      subjectName,
      className,
      date,
      shift,
      attendeesCount,
      specialEquipmentRequests,
      softwareRequests,
      notes,
      isRecurring,
      recurringWeeksCount: isRecurring ? recurringWeeksCount : undefined,
    });

    if (res.success) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
      closeBookingModal();
    } else {
      setFormError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-3xl overflow-hidden my-8 animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="bg-white border-b border-sky-100 p-5 relative">
          <button
            type="button"
            onClick={closeBookingModal}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-sky-50 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-sky-700 uppercase">
              TRƯỜNG ĐẠI HỌC HẢI PHÒNG • QUẢN LÝ PHÒNG THỰC HÀNH - THÍ NGHIỆM
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 mt-0.5">
            <Calendar className="w-5 h-5 text-sky-600" />
            Tạo Yêu Cầu Đăng Ký Mượn Phòng Thực Hành
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Người đăng ký: <strong className="text-sky-900">{currentUser.name}</strong> ({currentUser.code} - {currentUser.department})
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* STEP 1: Choose Room & Date & Shift */}
          <div className="bg-sky-50/40 p-4 rounded-xl border border-sky-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
                <School className="w-4 h-4 text-sky-600" />
                1. Lựa chọn Phòng & Thời gian thực hành
              </span>
              {selectedRoom && (
                <span className="text-xs text-slate-500">
                  Sức chứa: <strong className="text-sky-900">{selectedRoom.capacity}</strong> chỗ ngồi / máy
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Room select */}
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Chọn Phòng thực hành / Thí nghiệm <span className="text-rose-500">*</span>
                </label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm font-medium text-slate-800 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id} disabled={r.status === 'maintenance'}>
                      {r.code} - {r.name} ({r.building} - {r.capacity} máy) {r.status === 'maintenance' ? '[ĐANG BẢO TRÌ]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ngày thực hành <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={date}
                  min={getFormattedDate(0)}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                />
              </div>

              {/* Shift */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ca học / Tiết học <span className="text-rose-500">*</span>
                </label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value as ShiftTime)}
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm font-medium text-slate-800 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                >
                  {SHIFTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.period}: {s.timeRange})
                    </option>
                  ))}
                </select>
              </div>

              {/* Attendees count */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Số người tham gia <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    max={selectedRoom ? selectedRoom.capacity : 60}
                    value={attendeesCount}
                    onChange={(e) => setAttendeesCount(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs">
                    SV/người
                  </div>
                </div>
              </div>
            </div>

            {/* REAL-TIME CONFLICT ALERT BANNER */}
            {conflictResult.hasConflict && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 animate-in fade-in">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-rose-900">
                      CẢNH BÁO TRÙNG LỊCH HOẶC PHÒNG BẬN!
                    </p>
                    <p className="mt-1 text-rose-700">
                      Phòng <strong>{selectedRoom?.code}</strong> đã có lịch vào <strong>{SHIFTS.find((s) => s.id === shift)?.name} ngày {date}</strong> bởi:{' '}
                      <span className="font-semibold">{conflictResult.conflictingBooking?.userName}</span> ({conflictResult.conflictingBooking?.purposeDetail}).
                    </p>

                    {/* Auto Alternative Rooms Suggestions */}
                    {conflictResult.alternativeRooms.length > 0 ? (
                      <div className="mt-2.5 pt-2 border-t border-rose-200/60">
                        <span className="font-semibold text-rose-900 block mb-1 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                          Hệ thống gợi ý các phòng TRỐNG tương đương trong cùng khung giờ này:
                        </span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {conflictResult.alternativeRooms.slice(0, 3).map((alt) => (
                            <button
                              key={alt.id}
                              type="button"
                              onClick={() => setRoomId(alt.id)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-slate-800 font-medium hover:bg-rose-100/50 hover:border-rose-400 transition-colors shadow-2xs cursor-pointer"
                            >
                              <span className="font-bold text-sky-700">{alt.code}</span> ({alt.capacity} máy)
                              <ArrowRight className="w-3 h-3 text-rose-600" />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] text-rose-600 italic">
                        Hiện không có phòng cùng loại trống trong ca này. Vui lòng chọn ngày hoặc ca học khác.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!conflictResult.hasConflict && selectedRoom && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Phòng <strong>{selectedRoom.code}</strong> đang TRỐNG và sẵn sàng trong <strong>{SHIFTS.find((s) => s.id === shift)?.name} ({date})</strong>.
                </span>
              </div>
            )}
          </div>

          {/* STEP 2: Purpose & Subject Info */}
          <div className="bg-sky-50/40 p-4 rounded-xl border border-sky-100 space-y-3">
            <span className="text-xs font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-sky-600" />
              2. Mục đích sử dụng & Học phần
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Purpose Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mục đích chính <span className="text-rose-500">*</span>
                </label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as BookingPurpose)}
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
                >
                  <option value="course_practice">Thực hành học phần chính khóa</option>
                  <option value="scientific_research">Nghiên cứu khoa học (NCKH) & Đề tài</option>
                  <option value="exam">Thi kết thúc học phần / Đánh giá kỹ năng</option>
                  <option value="student_workshop">Hội thảo / Sinh hoạt CLB / Workshop</option>
                  <option value="group_study">Tự học nhóm / Làm đồ án sinh viên</option>
                  <option value="make_up_class">Học bù / Dạy phụ đạo</option>
                </select>
              </div>

              {/* Subject Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên Học phần / Đề tài
                </label>
                <input
                  type="text"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="VD: Lập trình Ứng dụng Web, Mạng máy tính..."
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>

              {/* Class Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lớp / Nhóm sinh viên
                </label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="VD: K22-CNTT1, Nhóm NCKH AI..."
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>

              {/* Purpose Detail */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Chi tiết nội dung buổi thực hành <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={purposeDetail}
                  onChange={(e) => setPurposeDetail(e.target.value)}
                  placeholder="VD: Thực hành cấu hình Router Cisco VLAN, kiểm tra bài lab 3..."
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>
            </div>
          </div>

          {/* STEP 3: Equipment & Software Requirements */}
          <div className="bg-sky-50/40 p-4 rounded-xl border border-sky-100 space-y-3">
            <span className="text-xs font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-sky-600" />
              3. Yêu cầu Thiết bị & Phần mềm cài đặt
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mượn thiết bị bổ sung / Đặc thù
                </label>
                <input
                  type="text"
                  value={specialEquipmentRequests}
                  onChange={(e) => setSpecialEquipmentRequests(e.target.value)}
                  placeholder="VD: Mượn 10 bộ Kit STM32, Máy test cáp mạng, Mic không dây..."
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phần mềm cần chuẩn bị sẵn trên máy
                </label>
                <input
                  type="text"
                  value={softwareRequests}
                  onChange={(e) => setSoftwareRequests(e.target.value)}
                  placeholder="VD: Visual Studio 2022, Cisco Packet Tracer, MATLAB..."
                  className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>
            </div>

            {/* Recurring option (for Lecturers / Teachers) */}
            <div className="pt-2 border-t border-sky-100">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="rounded border-sky-300 text-sky-600 focus:ring-sky-500 w-4 h-4"
                />
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5 text-sky-600" />
                  Đăng ký lịch lặp lại hàng tuần (Dành cho Lịch dạy học phần định kỳ)
                </span>
              </label>

              {isRecurring && (
                <div className="mt-2 pl-6 flex items-center gap-3">
                  <span className="text-xs text-slate-600">Số tuần lặp lại liên tiếp:</span>
                  <select
                    value={recurringWeeksCount}
                    onChange={(e) => setRecurringWeeksCount(parseInt(e.target.value))}
                    className="px-2.5 py-1 border border-sky-200 rounded-md text-xs font-semibold text-slate-800 bg-white"
                  >
                    <option value={4}>4 tuần (1 tháng)</option>
                    <option value={8}>8 tuần (Nửa học kỳ)</option>
                    <option value={15}>15 tuần (Cả học kỳ)</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={closeBookingModal}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Hủy bỏ
            </button>

            <button
              type="submit"
              disabled={conflictResult.hasConflict}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-xs transition-all flex items-center gap-2 ${
                conflictResult.hasConflict
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-sky-600 hover:bg-sky-700 active:scale-98 cursor-pointer'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {currentUser.role === 'admin' ? 'Xếp Lịch & Phê Duyệt Ngay' : 'Gửi Đơn Đăng Ký Phòng'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
