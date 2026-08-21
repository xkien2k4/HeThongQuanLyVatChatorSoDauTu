import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { SHIFTS } from '../types';
import {
  Clock,
  Search,
  Filter,
  Download,
  Calendar,
  User,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Printer
} from 'lucide-react';

export const UsageHistoryView: React.FC = () => {
  const { usageLogs, rooms } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState('all');

  const filteredLogs = useMemo(() => {
    return usageLogs.filter((log) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        log.roomName.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.userCode.toLowerCase().includes(q) ||
        log.purpose.toLowerCase().includes(q);

      const matchRoom = selectedRoom === 'all' || log.roomId === selectedRoom;
      const matchCondition = selectedCondition === 'all' || log.equipmentCondition === selectedCondition;

      return matchSearch && matchRoom && matchCondition;
    });
  }, [usageLogs, searchQuery, selectedRoom, selectedCondition]);

  const exportCSV = () => {
    const headers = ['Mã Đơn', 'Phòng Thực Hành', 'Người Mượn', 'Mã GV/SV', 'Ngày', 'Ca Học', 'Mục Đích', 'Giờ Vào', 'Giờ Ra', 'Số SV', 'Tình Trạng Thiết Bị', 'Ghi Chú'];
    const rows = filteredLogs.map((l) => [
      l.bookingId,
      `"${l.roomName}"`,
      `"${l.userName}"`,
      l.userCode,
      l.date,
      SHIFTS.find((s) => s.id === l.shift)?.name || l.shift,
      `"${l.purpose}"`,
      l.checkInTime,
      l.checkOutTime || '',
      l.attendeeCount,
      `"${l.equipmentCondition}"`,
      `"${l.notes || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Nhat_ky_su_dung_phong_lab_DHHP_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-sky-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-sky-700 uppercase tracking-wider">
              NHẬT KÝ VẬN HÀNH & KIỂM ĐỊNH
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mt-0.5">
            <Clock className="w-6 h-6 text-sky-600" />
            Lịch Sử Sử Dụng & Bàn Giao Phòng Thực Hành
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Ghi nhận toàn bộ thời gian mở/khóa cửa phòng, số lượng sinh viên tham gia và tình trạng thiết bị sau mỗi buổi học.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Xuất Nhật Ký (Excel/CSV)</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-sky-100 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Tìm kiếm theo tên / môn học / người mượn:
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập tên GV, SV, môn học..."
              className="w-full pl-9 pr-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 outline-none bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Lọc theo Phòng thực hành:
          </label>
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
            className="w-full px-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
          >
            <option value="all">Tất cả các phòng máy</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.code} - {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Tình trạng bàn giao thiết bị:
          </label>
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="w-full px-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
          >
            <option value="all">Tất cả tình trạng</option>
            <option value="Tốt / Bình thường">Tốt / Bình thường</option>
            <option value="Có sự cố nhỏ">Có sự cố nhỏ</option>
            <option value="Hỏng hóc cần sửa chữa">Hỏng hóc cần sửa chữa</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-sky-50/50 border-b border-sky-100 text-slate-700 font-bold">
                <th className="p-3">Thời Gian / Ngày</th>
                <th className="p-3">Phòng Thực Hành</th>
                <th className="p-3">Người Mượn & Vai Trò</th>
                <th className="p-3">Mục Đích / Nội Dung Học Phần</th>
                <th className="p-3">Check-in / Check-out</th>
                <th className="p-3">Số SV</th>
                <th className="p-3">Tình Trạng Thiết Bị</th>
                <th className="p-3">Ghi Chú Bàn Giao</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    Chưa có nhật ký ghi nhận nào trong bộ lọc này.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-sky-50/30 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{log.date}</div>
                      <div className="text-[11px] text-sky-700 font-semibold">
                        {SHIFTS.find((s) => s.id === log.shift)?.name}
                      </div>
                    </td>
                    <td className="p-3">
                      <strong className="text-sky-800">{log.roomName}</strong>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">{log.userName}</div>
                      <span className="text-[11px] text-slate-500">{log.userCode}</span>
                    </td>
                    <td className="p-3 text-slate-700 max-w-xs">{log.purpose}</td>
                    <td className="p-3">
                      <div className="text-emerald-700 font-medium">Vào: {log.checkInTime.slice(11) || log.checkInTime}</div>
                      <div className="text-slate-500 text-[11px]">Ra: {log.checkOutTime ? log.checkOutTime.slice(11) : '--:--:--'}</div>
                    </td>
                    <td className="p-3 font-semibold text-slate-800">{log.attendeeCount} SV</td>
                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          log.equipmentCondition === 'Tốt / Bình thường'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.equipmentCondition === 'Có sự cố nhỏ'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {log.equipmentCondition === 'Tốt / Bình thường' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                        )}
                        {log.equipmentCondition}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500 italic max-w-xs">{log.notes || 'Không có'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
