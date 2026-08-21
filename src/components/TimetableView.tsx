import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ShiftTime, SHIFTS, BookingRequest } from '../types';
import { getFormattedDate } from '../data/mockData';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  School,
  Clock,
  User,
  Plus,
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye
} from 'lucide-react';

export const TimetableView: React.FC = () => {
  const { rooms, bookings, openBookingModal, currentUser } = useApp();

  // State for selected room filter (all or specific room)
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id || 'all');
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [weekOffset, setWeekOffset] = useState<number>(0); // 0 = this week, +1 = next week, -1 = last week
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<BookingRequest | null>(null);

  // Helper to compute dates for the 7 days of the selected week (Monday to Sunday)
  const weekDays = useMemo(() => {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 is Sunday, 1 is Monday...
    const distanceToMonday = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;

    const monday = new Date(today);
    monday.setDate(today.getDate() + distanceToMonday + weekOffset * 7);

    const days = [];
    const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const isToday = dateStr === getFormattedDate(0);

      days.push({
        dayName: dayNames[i],
        dateStr,
        formattedDate: `${d.getDate()}/${d.getMonth() + 1}`,
        isToday,
      });
    }
    return days;
  }, [weekOffset]);

  // Filtered rooms based on building
  const availableRooms = useMemo(() => {
    if (selectedBuilding === 'all') return rooms;
    return rooms.filter((r) => r.building.includes(selectedBuilding));
  }, [rooms, selectedBuilding]);

  // Active room for schedule display
  const currentRoom = useMemo(() => {
    if (selectedRoomId === 'all') return null;
    return rooms.find((r) => r.id === selectedRoomId);
  }, [rooms, selectedRoomId]);

  // Find booking for a specific room, date, shift
  const getBookingForSlot = (targetRoomId: string, dateStr: string, shiftId: ShiftTime) => {
    return bookings.find(
      (b) =>
        b.roomId === targetRoomId &&
        b.date === dateStr &&
        b.shift === shiftId &&
        b.status !== 'cancelled' &&
        b.status !== 'rejected'
    );
  };

  const getStatusColor = (status: BookingRequest['status']) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-50 border-emerald-300 text-emerald-900';
      case 'in_progress':
        return 'bg-blue-100 border-blue-400 text-blue-900 ring-2 ring-blue-500/20';
      case 'pending':
        return 'bg-amber-50 border-amber-300 text-amber-900';
      case 'completed':
        return 'bg-slate-100 border-slate-300 text-slate-700';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white p-5 rounded-2xl border border-sky-100 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-sky-700 uppercase tracking-wider">
                TRA CỨU LỊCH PHÒNG & THỜI KHÓA BIỂU
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mt-0.5">
              <Calendar className="w-6 h-6 text-sky-600" />
              Lịch Sử Dụng Phòng Thực Hành - Thí Nghiệm ĐHHP
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Xem lịch tuần, kiểm tra phòng trống theo thời gian thực và bấm vào ô trống để đăng ký trực tiếp.
            </p>
          </div>

          {/* Week Navigation */}
          <div className="flex items-center gap-2 self-start lg:self-center">
            <button
              type="button"
              onClick={() => setWeekOffset((prev) => prev - 1)}
              className="p-2 rounded-lg border border-sky-200 hover:bg-sky-50 text-sky-700 transition-colors cursor-pointer"
              title="Tuần trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                weekOffset === 0
                  ? 'bg-sky-50 border-sky-300 text-sky-700'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {weekOffset === 0 ? 'Tuần Hiện Tại' : `Tuần ${weekDays[0].formattedDate} - ${weekDays[6].formattedDate}`}
            </button>

            <button
              type="button"
              onClick={() => setWeekOffset((prev) => prev + 1)}
              className="p-2 rounded-lg border border-sky-200 hover:bg-sky-50 text-sky-700 transition-colors cursor-pointer"
              title="Tuần sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters bar */}
        <div className="mt-5 pt-4 border-t border-sky-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Building Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lọc theo Tòa nhà / Khu vực:
            </label>
            <select
              value={selectedBuilding}
              onChange={(e) => {
                setSelectedBuilding(e.target.value);
                if (e.target.value !== 'all') {
                  const firstRoomInBldg = rooms.find((r) => r.building.includes(e.target.value));
                  if (firstRoomInBldg) setSelectedRoomId(firstRoomInBldg.id);
                }
              }}
              className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
            >
              <option value="all">-- Tất cả các khu nhà ĐHHP --</option>
              <option value="Khu Giảng đường A">Khu Giảng đường A</option>
              <option value="Khu Giảng đường B">Khu Giảng đường B</option>
              <option value="Khu Trung tâm Thí nghiệm C">Khu Trung tâm Thí nghiệm C</option>
              <option value="Khu Công nghệ Số D">Khu Công nghệ Số D</option>
              <option value="Khu Rèn luyện NV Sư phạm E">Khu Rèn luyện Sư phạm E</option>
            </select>
          </div>

          {/* Specific Room Select */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Chọn Phòng thực hành để hiển thị thời khóa biểu chi tiết:
            </label>
            <select
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-sky-500 bg-white"
            >
              {availableRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} • {r.name} ({r.building} - {r.capacity} chỗ) {r.status === 'maintenance' ? '[BẢO TRÌ]' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Room Quick Info Banner */}
      {currentRoom && (
        <div className="bg-white p-4 rounded-xl border border-sky-100 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {currentRoom.code.split('-')[1] || currentRoom.code}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  <span className="text-sky-700">{currentRoom.code}</span>: {currentRoom.name}
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    currentRoom.status === 'available'
                      ? 'bg-emerald-100 text-emerald-700'
                      : currentRoom.status === 'in_use'
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {currentRoom.status === 'available'
                    ? 'Sẵn sàng'
                    : currentRoom.status === 'in_use'
                    ? 'Đang hoạt động'
                    : 'Đang bảo trì'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Vị trí: <strong>{currentRoom.building}</strong> (Tầng {currentRoom.floor}) • Sức chứa: <strong>{currentRoom.capacity} chỗ máy</strong> • Quản lý: {currentRoom.manager}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openBookingModal(currentRoom.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Đăng ký phòng {currentRoom.code}</span>
          </button>
        </div>
      )}

      {/* Timetable Grid View */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-sky-100 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-4 text-xs">
            <span className="font-bold text-slate-700">Chú thích trạng thái:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300"></span>
              <span className="text-slate-600">Đã duyệt chính thức</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-sky-100 border border-sky-300"></span>
              <span className="text-slate-600">Đang có lớp học</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300"></span>
              <span className="text-slate-600">Chờ duyệt</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-50 border border-slate-200"></span>
              <span className="text-slate-600">Ô trống (Bấm để đặt)</span>
            </div>
          </div>
        </div>

        {/* The Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs min-w-[850px]">
            <thead>
              <tr className="bg-sky-50/70 border-b border-sky-100">
                <th className="p-3 font-bold text-sky-900 w-36 border-r border-sky-100">
                  Khung giờ / Ca học
                </th>
                {weekDays.map((day) => (
                  <th
                    key={day.dateStr}
                    className={`p-3 font-semibold text-center border-r border-sky-100 last:border-r-0 ${
                      day.isToday ? 'bg-sky-100/80 text-sky-900 font-bold' : 'text-slate-700'
                    }`}
                  >
                    <div>{day.dayName}</div>
                    <div className="text-[11px] text-sky-600 font-normal">{day.formattedDate}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SHIFTS.map((shift) => (
                <tr key={shift.id} className="hover:bg-sky-50/30 transition-colors">
                  {/* Shift label */}
                  <td className="p-3 bg-sky-50/30 border-r border-sky-100 align-top">
                    <div className="font-bold text-slate-900">{shift.name}</div>
                    <div className="text-[11px] text-sky-700 font-semibold mt-0.5">{shift.period}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3 text-sky-500" />
                      {shift.timeRange}
                    </div>
                  </td>

                  {/* 7 Days cells */}
                  {weekDays.map((day) => {
                    if (!currentRoom) return null;
                    const booking = getBookingForSlot(currentRoom.id, day.dateStr, shift.id);

                    return (
                      <td
                        key={day.dateStr}
                        className={`p-2 border-r border-sky-100 last:border-r-0 align-top min-h-[90px] h-24 transition-colors ${
                          day.isToday ? 'bg-sky-50/40' : ''
                        }`}
                      >
                        {booking ? (
                          /* Booked Slot Card */
                          <div
                            onClick={() => setSelectedBookingDetail(booking)}
                            className={`h-full p-2 rounded-lg border text-left cursor-pointer transition-all hover:shadow-md ${getStatusColor(
                              booking.status
                            )}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs truncate max-w-[100px]">
                                {booking.subjectName || booking.purposeDetail}
                              </span>
                              <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded-sm bg-white/70">
                                {booking.status === 'approved'
                                  ? 'Đã duyệt'
                                  : booking.status === 'in_progress'
                                  ? 'Đang học'
                                  : 'Chờ duyệt'}
                              </span>
                            </div>

                            <p className="text-[11px] font-medium text-slate-800 mt-1 truncate">
                              GV: {booking.userName}
                            </p>
                            <div className="flex items-center justify-between text-[10px] text-slate-600 mt-1">
                              <span className="truncate max-w-[70px]">{booking.className || 'Lớp HP'}</span>
                              <span>{booking.attendeesCount} SV</span>
                            </div>
                          </div>
                        ) : (
                          /* Empty Available Slot - 1 Click to Book */
                          <button
                            type="button"
                            onClick={() => openBookingModal(currentRoom.id, day.dateStr, shift.id)}
                            className="w-full h-full rounded-lg border border-dashed border-sky-200 hover:border-sky-500 hover:bg-sky-50/60 p-2 flex flex-col items-center justify-center text-slate-400 hover:text-sky-700 transition-all group cursor-pointer"
                          >
                            <Plus className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-medium mt-1 text-slate-500 group-hover:text-sky-700">Trống • Đặt</span>
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Inspection Modal */}
      {selectedBookingDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-lg overflow-hidden animate-in zoom-in-95">
            <div className="bg-white border-b border-sky-100 p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-sky-600 font-bold uppercase tracking-wider">
                  CHI TIẾT PHIẾU ĐĂNG KÝ PHÒNG
                </span>
                <h3 className="font-bold text-base text-slate-900">
                  Mã phiếu: <span className="text-sky-700">{selectedBookingDetail.bookingCode}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBookingDetail(null)}
                className="p-1 rounded-full hover:bg-sky-50 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
                <div>
                  <span className="text-slate-500 block">Phòng thực hành:</span>
                  <strong className="text-slate-900 text-sm">{selectedBookingDetail.roomName}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Thời gian:</span>
                  <strong className="text-slate-900">
                    {SHIFTS.find((s) => s.id === selectedBookingDetail.shift)?.name} (
                    {selectedBookingDetail.date})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Người đăng ký:</span>
                  <strong className="text-slate-900">{selectedBookingDetail.userName}</strong> (
                  {selectedBookingDetail.userCode})
                </div>
                <div>
                  <span className="text-slate-500 block">Đơn vị / Lớp:</span>
                  <strong className="text-slate-900">{selectedBookingDetail.className || selectedBookingDetail.userDepartment}</strong>
                </div>
              </div>

              <div>
                <span className="text-slate-500 block">Mục đích sử dụng:</span>
                <p className="font-medium text-slate-800 mt-0.5">{selectedBookingDetail.purposeDetail}</p>
              </div>

              {selectedBookingDetail.specialEquipmentRequests && (
                <div>
                  <span className="text-slate-500 block">Yêu cầu thiết bị mượn thêm:</span>
                  <p className="text-sky-800 bg-sky-50 p-2 rounded-lg border border-sky-200 mt-0.5">
                    {selectedBookingDetail.specialEquipmentRequests}
                  </p>
                </div>
              )}

              {selectedBookingDetail.softwareRequests && (
                <div>
                  <span className="text-slate-500 block">Phần mềm yêu cầu:</span>
                  <p className="text-slate-700 bg-slate-100 p-2 rounded-lg mt-0.5">
                    {selectedBookingDetail.softwareRequests}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <span className="text-slate-500">Trạng thái phê duyệt:</span>
                <span
                  className={`font-bold px-2.5 py-1 rounded-full text-xs ${
                    selectedBookingDetail.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : selectedBookingDetail.status === 'in_progress'
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {selectedBookingDetail.status === 'approved'
                    ? 'ĐÃ PHÊ DUYỆT'
                    : selectedBookingDetail.status === 'in_progress'
                    ? 'ĐANG THỰC HÀNH'
                    : 'CHỜ PHÊ DUYỆT'}
                </span>
              </div>
            </div>

            <div className="bg-slate-50/70 p-3 border-t border-sky-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedBookingDetail(null)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shadow-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
