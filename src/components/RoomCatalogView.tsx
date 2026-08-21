import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Room, RoomType, RoomStatus } from '../types';
import {
  School,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Cpu,
  Monitor,
  Wind,
  Video,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Layers,
  Wrench,
  X,
  Eye
} from 'lucide-react';

export const RoomCatalogView: React.FC = () => {
  const { rooms, addRoom, updateRoom, deleteRoom, openBookingModal, currentUser } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modal states
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [selectedRoomDetail, setSelectedRoomDetail] = useState<Room | null>(null);

  // Form State for Add/Edit
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formBuilding, setFormBuilding] = useState('Khu A (171 Phan Đăng Lưu)');
  const [formFloor, setFormFloor] = useState(1);
  const [formType, setFormType] = useState<RoomType>('computer_lab');
  const [formCapacity, setFormCapacity] = useState(40);
  const [formStatus, setFormStatus] = useState<RoomStatus>('available');
  const [formStatusNote, setFormStatusNote] = useState('');
  const [formManager, setFormManager] = useState('ThS. Hoàng Quốc Bảo (0912.345.678)');
  const [formDescription, setFormDescription] = useState('');
  const [formSoftware, setFormSoftware] = useState('');
  const [formEquipmentsText, setFormEquipmentsText] = useState('');
  const [formAcCount, setFormAcCount] = useState(2);
  const [formProjectorCount, setFormProjectorCount] = useState(1);

  // Filter logic
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      // Search query (code, name, equipments, software)
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.building.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.equipments.some((eq) => eq.name.toLowerCase().includes(q) || eq.spec?.toLowerCase().includes(q)) ||
        r.softwareInstalled?.some((sw) => sw.toLowerCase().includes(q));

      // Type filter
      const matchType = selectedType === 'all' || r.type === selectedType;

      // Building filter
      const matchBuilding = selectedBuilding === 'all' || r.building.includes(selectedBuilding);

      // Status filter
      const matchStatus = selectedStatus === 'all' || r.status === selectedStatus;

      return matchSearch && matchType && matchBuilding && matchStatus;
    });
  }, [rooms, searchQuery, selectedType, selectedBuilding, selectedStatus]);

  const openAddModal = () => {
    setEditingRoomId(null);
    setFormCode('LAB-A' + Math.floor(100 + Math.random() * 900));
    setFormName('');
    setFormBuilding('Khu Giảng đường A (171 Phan Đăng Lưu)');
    setFormFloor(1);
    setFormType('physics_lab');
    setFormCapacity(40);
    setFormStatus('available');
    setFormStatusNote('');
    setFormManager('TS. Đặng Thanh Hải (Trưởng PTN Vật lý)');
    setFormDescription('Phòng thí nghiệm hiện đại phục vụ các học phần thí nghiệm Cơ - Điện - Quang.');
    setFormSoftware('Phần mềm mô phỏng vật lý CASSY Lab, PhET Interactive Simulations');
    setFormEquipmentsText('Bộ thí nghiệm dao động cơ học, Hệ thống đo đạc điện từ trường, Băng quang học');
    setFormAcCount(2);
    setFormProjectorCount(1);
    setIsAddEditModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoomId(room.id);
    setFormCode(room.code);
    setFormName(room.name);
    setFormBuilding(room.building);
    setFormFloor(room.floor);
    setFormType(room.type);
    setFormCapacity(room.capacity);
    setFormStatus(room.status);
    setFormStatusNote(room.statusNote || '');
    setFormManager(room.manager);
    setFormDescription(room.description);
    setFormSoftware(room.softwareInstalled ? room.softwareInstalled.join(', ') : '');
    setFormEquipmentsText(room.equipments.map((eq) => `${eq.quantity} ${eq.name}`).join(', '));
    setFormAcCount(room.acCount || 2);
    setFormProjectorCount(room.projectorCount || 1);
    setIsAddEditModalOpen(true);
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode || !formName) return;

    const equipmentsList = formEquipmentsText
      .split(',')
      .map((item, idx) => {
        const trimmed = item.trim();
        return {
          id: `eq_custom_${Date.now()}_${idx}`,
          name: trimmed,
          quantity: 1,
          status: 'good' as const,
        };
      })
      .filter((eq) => eq.name.length > 0);

    const softwareList = formSoftware
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (editingRoomId) {
      updateRoom(editingRoomId, {
        code: formCode,
        name: formName,
        building: formBuilding,
        floor: Number(formFloor),
        type: formType,
        capacity: Number(formCapacity),
        status: formStatus,
        statusNote: formStatusNote,
        manager: formManager,
        description: formDescription,
        softwareInstalled: softwareList,
        equipments: equipmentsList.length > 0 ? equipmentsList : undefined,
        acCount: Number(formAcCount),
        projectorCount: Number(formProjectorCount),
      });
    } else {
      addRoom({
        code: formCode,
        name: formName,
        building: formBuilding,
        floor: Number(formFloor),
        type: formType,
        capacity: Number(formCapacity),
        status: formStatus,
        statusNote: formStatusNote,
        manager: formManager,
        description: formDescription,
        softwareInstalled: softwareList,
        equipments: equipmentsList,
        acCount: Number(formAcCount),
        projectorCount: Number(formProjectorCount),
        imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=80',
      });
    }

    setIsAddEditModalOpen(false);
  };

  const getTypeLabel = (type: RoomType) => {
    switch (type) {
      case 'physics_lab':
        return 'Phòng TN Vật lý (Cơ - Điện - Quang)';
      case 'chem_bio_lab':
        return 'Phòng TH Hóa học - Sinh học (Lượng nhỏ)';
      case 'vqlab_quantum':
        return 'Phòng TN Lượng tử ảo (VQLab)';
      case 'it_computer_lab':
        return 'Phòng Máy tính & CNTT';
      case 'pedagogy_language_lab':
        return 'Phòng NV Sư phạm & Ngoại ngữ';
      default:
        return 'Phòng Thực hành Chuyên ngành';
    }
  };

  const getTypeBadgeColor = (type: RoomType) => {
    switch (type) {
      case 'physics_lab':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'chem_bio_lab':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'vqlab_quantum':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'it_computer_lab':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'pedagogy_language_lab':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Admin Actions */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#003B73] uppercase tracking-wider">
              CƠ SỞ VẬT CHẤT & THIẾT BỊ ĐHHP
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mt-0.5">
            <School className="w-6 h-6 text-[#003B73]" />
            Danh Mục Phòng Thực Hành & Thí Nghiệm
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Tổng cộng: <strong className="text-slate-900">{rooms.length} phòng</strong> chuyên dụng tại các khu giảng đường ĐH Hải Phòng.
          </p>
        </div>

        {/* Action button for adding new room */}
        <div className="flex items-center gap-2">
          {currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Phòng Máy Mới</span>
            </button>
          )}

          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lưới Thẻ
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Danh Sách Bảng
            </button>
          </div>
        </div>
      </div>


      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-sky-100 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Tìm kiếm phòng / thiết bị:
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-sky-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập PHYS-101, VQLab, Micropipette..."
              className="w-full pl-9 pr-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 outline-none bg-white"
            />
          </div>
        </div>

        {/* Building */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Khu nhà:
          </label>
          <select
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
            className="w-full px-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
          >
            <option value="all">Tất cả khu nhà</option>
            <option value="Khu Giảng đường A">Khu Giảng đường A</option>
            <option value="Khu Giảng đường B">Khu Giảng đường B</option>
            <option value="Khu Trung tâm Thí nghiệm C">Khu Trung tâm Thí nghiệm C</option>
            <option value="Khu Công nghệ Số D">Khu Công nghệ Số D</option>
            <option value="Khu Rèn luyện NV Sư phạm E">Khu Rèn luyện Sư phạm E</option>
          </select>
        </div>

        {/* Type */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Hệ thống phòng:
          </label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
          >
            <option value="all">Tất cả 5 hệ thống phòng</option>
            <option value="physics_lab">Phòng TN Vật lý (Cơ - Điện - Quang)</option>
            <option value="chem_bio_lab">Phòng TH Hóa học - Sinh học (KHTN Lượng nhỏ)</option>
            <option value="vqlab_quantum">Phòng TN Lượng tử ảo (VQLab)</option>
            <option value="it_computer_lab">Phòng Máy tính & CNTT</option>
            <option value="pedagogy_language_lab">Phòng NV Sư phạm & Ngoại ngữ</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Trạng thái sử dụng:
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-1.5 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 bg-white"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="available">Sẵn sàng (Available)</option>
            <option value="in_use">Đang có lớp học (In Use)</option>
            <option value="maintenance">Đang bảo trì / Sửa chữa</option>
          </select>
        </div>
      </div>

      {/* Main Content Display */}
      {viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-2xl border border-sky-100 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Image & Badges */}
                <div className="relative h-44 bg-sky-50 overflow-hidden">
                  <img
                    src={room.imageUrl || 'https://images.unsplash.com/photo-1562774053-701939374585?w=600'}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-black/30"></div>

                  {/* Room Code Badge */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-sky-600 text-white font-bold text-xs shadow-md border border-white/20">
                    {room.code}
                  </div>

                  {/* Status Badge */}
                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-md ${
                        room.status === 'available'
                          ? 'bg-emerald-500 text-white'
                          : room.status === 'in_use'
                          ? 'bg-sky-500 text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {room.status === 'available'
                        ? 'Sẵn sàng'
                        : room.status === 'in_use'
                        ? 'Đang có lớp'
                        : 'Bảo trì'}
                    </span>
                  </div>

                  {/* Room Name on bottom of image */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">
                      {getTypeLabel(room.type)}
                    </span>
                    <h3 className="font-bold text-sm leading-tight line-clamp-1">{room.name}</h3>
                  </div>
                </div>

                {/* Body Specs */}
                <div className="p-4 space-y-3 text-xs">
                  {/* Location & Capacity */}
                  <div className="flex items-center justify-between text-slate-600 bg-sky-50/50 p-2 rounded-lg border border-sky-100">
                    <span className="font-medium">{room.building} (Tầng {room.floor})</span>
                    <span className="font-bold text-sky-900 text-xs bg-white px-2 py-0.5 rounded border border-sky-200">
                      {room.capacity} Chỗ
                    </span>
                  </div>

                  {/* Maintenance note if any */}
                  {room.status === 'maintenance' && room.statusNote && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-[11px] flex items-start gap-1.5">
                      <Wrench className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                      <span>{room.statusNote}</span>
                    </div>
                  )}

                  {/* Equipments preview */}
                  <div>
                    <span className="font-bold text-slate-700 block mb-1">Thiết bị nổi bật:</span>
                    <ul className="space-y-1 text-slate-600 text-[11px]">
                      {room.equipments.slice(0, 2).map((eq) => (
                        <li key={eq.id} className="flex items-center gap-1.5 truncate">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0"></span>
                          <span className="truncate">{eq.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Software tags */}
                  {room.softwareInstalled && room.softwareInstalled.length > 0 && (
                    <div>
                      <span className="font-bold text-slate-700 block mb-1">Phần mềm có sẵn:</span>
                      <div className="flex flex-wrap gap-1">
                        {room.softwareInstalled.slice(0, 3).map((sw, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-100 text-[10px]">
                            {sw}
                          </span>
                        ))}
                        {room.softwareInstalled.length > 3 && (
                          <span className="px-1.5 py-0.5 text-[10px] text-slate-400">
                            +{room.softwareInstalled.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 pt-0 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRoomDetail(room)}
                  className="px-3 py-1.5 rounded-lg border border-sky-200 hover:bg-sky-50 text-sky-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Chi tiết</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => openEditModal(room)}
                      className="p-1.5 rounded-lg border border-sky-200 hover:bg-sky-50 text-sky-600 transition-colors cursor-pointer"
                      title="Sửa thông tin phòng"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openBookingModal(room.id)}
                    disabled={room.status === 'maintenance'}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                      room.status === 'maintenance'
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-sky-600 hover:bg-sky-700 text-white shadow-xs cursor-pointer'
                    }`}
                  >
                    <span>Đặt phòng</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-sky-50/70 border-b border-sky-100 text-sky-900 font-bold">
                  <th className="p-3">Mã Phòng</th>
                  <th className="p-3">Tên Phòng Thực Hành</th>
                  <th className="p-3">Khu Nhà & Vị Trí</th>
                  <th className="p-3">Sức Chứa</th>
                  <th className="p-3">Loại Phòng</th>
                  <th className="p-3">Trạng Thái</th>
                  <th className="p-3">Cán Bộ Phụ Trách</th>
                  <th className="p-3 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRooms.map((room) => (
                  <tr key={room.id} className="hover:bg-sky-50/40 transition-colors">
                    <td className="p-3 font-bold text-sky-700">{room.code}</td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">{room.name}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{room.description}</div>
                    </td>
                    <td className="p-3 text-slate-600">
                      {room.building} (Tầng {room.floor})
                    </td>
                    <td className="p-3 font-semibold text-slate-800">{room.capacity} máy</td>
                    <td className="p-3 text-slate-700">{getTypeLabel(room.type)}</td>
                    <td className="p-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          room.status === 'available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : room.status === 'in_use'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {room.status === 'available'
                          ? 'Sẵn sàng'
                          : room.status === 'in_use'
                          ? 'Đang có lớp'
                          : 'Bảo trì'}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">{room.manager}</td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => setSelectedRoomDetail(room)}
                        className="px-2 py-1 rounded bg-sky-50 hover:bg-sky-100 text-sky-700 font-medium cursor-pointer border border-sky-200"
                      >
                        Xem
                      </button>
                      <button
                        type="button"
                        onClick={() => openBookingModal(room.id)}
                        disabled={room.status === 'maintenance'}
                        className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white font-medium cursor-pointer disabled:opacity-50"
                      >
                        Đặt
                      </button>
                      {currentUser.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => openEditModal(room)}
                          className="px-2 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium cursor-pointer"
                        >
                          Sửa
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Room Detail Modal */}
      {selectedRoomDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-2xl overflow-hidden animate-in zoom-in-95">
            <div className="bg-white border-b border-sky-100 p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-sky-600 font-bold uppercase tracking-wider">
                  CHI TIẾT PHÒNG THỰC HÀNH
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  <span className="text-sky-700 font-bold">{selectedRoomDetail.code}</span>: {selectedRoomDetail.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRoomDetail(null)}
                className="p-1.5 rounded-full hover:bg-sky-50 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Quick specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
                <div>
                  <span className="text-slate-500 block">Vị trí:</span>
                  <strong className="text-slate-900">{selectedRoomDetail.building}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Sức chứa:</span>
                  <strong className="text-slate-900">{selectedRoomDetail.capacity} Chỗ ngồi</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Điều hòa / Máy chiếu:</span>
                  <strong className="text-slate-900">{selectedRoomDetail.acCount} ĐH / {selectedRoomDetail.projectorCount} MC</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Trạng thái:</span>
                  <span className="font-bold text-emerald-700 uppercase">{selectedRoomDetail.status}</span>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-800 text-sm block mb-1">Mô tả chức năng:</span>
                <p className="text-slate-600 leading-relaxed">{selectedRoomDetail.description}</p>
              </div>

              {/* Equipment list */}
              <div>
                <span className="font-bold text-slate-800 text-sm block mb-2">Danh sách trang thiết bị chi tiết:</span>
                <div className="border border-sky-100 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-sky-50/70 border-b border-sky-100 text-sky-900">
                      <tr>
                        <th className="p-2.5">Thiết bị</th>
                        <th className="p-2.5">Số lượng</th>
                        <th className="p-2.5">Tình trạng</th>
                        <th className="p-2.5">Thông số kỹ thuật</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedRoomDetail.equipments.map((eq) => (
                        <tr key={eq.id}>
                          <td className="p-2.5 font-medium text-slate-800">{eq.name}</td>
                          <td className="p-2.5">{eq.quantity}</td>
                          <td className="p-2.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                              {eq.status === 'good' ? 'Hoạt động tốt' : 'Cần bảo trì'}
                            </span>
                          </td>
                          <td className="p-2.5 text-slate-500">{eq.spec || '--'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Software list */}
              {selectedRoomDetail.softwareInstalled && (
                <div>
                  <span className="font-bold text-slate-800 text-sm block mb-1.5">Phần mềm đã cài đặt trên máy:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRoomDetail.softwareInstalled.map((sw, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 font-medium text-xs border border-sky-200">
                        {sw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-slate-50/70 p-4 border-t border-sky-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">Quản lý: {selectedRoomDetail.manager}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRoomDetail(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const rId = selectedRoomDetail.id;
                    setSelectedRoomDetail(null);
                    openBookingModal(rId);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shadow-xs"
                >
                  Đăng ký phòng này
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Add/Edit Room Modal */}
      {isAddEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-2xl overflow-hidden animate-in zoom-in-95">
            <div className="bg-white border-b border-sky-100 p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-sky-600 font-bold uppercase tracking-wider">
                  QUẢN TRỊ VIÊN
                </span>
                <h3 className="font-bold text-base text-slate-900">
                  {editingRoomId ? 'Cập Nhật Thông Tin Phòng Thực Hành' : 'Thêm Phòng Thực Hành / Thí Nghiệm Mới'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddEditModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-sky-50 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mã phòng *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="VD: LAB-A101"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tên phòng thực hành *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="VD: Phòng Thực hành Lập trình Web"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Khu nhà / Tòa nhà *</label>
                  <select
                    value={formBuilding}
                    onChange={(e) => setFormBuilding(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                  >
                    <option value="Khu Giảng đường A (171 Phan Đăng Lưu)">Khu Giảng đường A (171 Phan Đăng Lưu)</option>
                    <option value="Khu Giảng đường B">Khu Giảng đường B</option>
                    <option value="Khu Trung tâm Thí nghiệm C">Khu Trung tâm Thí nghiệm C</option>
                    <option value="Khu Công nghệ Số D">Khu Công nghệ Số D</option>
                    <option value="Khu Rèn luyện NV Sư phạm E">Khu Rèn luyện NV Sư phạm E</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hệ thống phòng *</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as RoomType)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                  >
                    <option value="physics_lab">Phòng TN Vật lý (Cơ - Điện - Quang)</option>
                    <option value="chem_bio_lab">Phòng TH Hóa học - Sinh học (KHTN Lượng nhỏ)</option>
                    <option value="vqlab_quantum">Phòng TN Lượng tử ảo (VQLab)</option>
                    <option value="it_computer_lab">Phòng Máy tính & CNTT</option>
                    <option value="pedagogy_language_lab">Phòng NV Sư phạm & Ngoại ngữ</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sức chứa (Chỗ máy) *</label>
                  <input
                    type="number"
                    min={1}
                    value={formCapacity}
                    onChange={(e) => setFormCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trạng thái phòng *</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as RoomStatus)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="available">Sẵn sàng (Available)</option>
                    <option value="in_use">Đang sử dụng (In Use)</option>
                    <option value="maintenance">Đang bảo trì (Maintenance)</option>
                  </select>
                </div>
              </div>

              {formStatus === 'maintenance' && (
                <div>
                  <label className="block font-semibold text-amber-800 mb-1">Ghi chú bảo trì:</label>
                  <input
                    type="text"
                    value={formStatusNote}
                    onChange={(e) => setFormStatusNote(e.target.value)}
                    placeholder="VD: Đang sửa mạng LAN, dự kiến xong ngày 25/08"
                    className="w-full px-3 py-2 border border-amber-300 rounded-lg bg-amber-50"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Danh sách thiết bị (cách nhau bởi dấu phẩy):</label>
                <textarea
                  rows={2}
                  value={formEquipmentsText}
                  onChange={(e) => setFormEquipmentsText(e.target.value)}
                  placeholder="VD: 45 PC Core i7, 1 Máy chiếu 4K, 2 Điều hòa Daikin..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                ></textarea>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phần mềm cài đặt sẵn:</label>
                <input
                  type="text"
                  value={formSoftware}
                  onChange={(e) => setFormSoftware(e.target.value)}
                  placeholder="VD: VS Code, Node.js, Packet Tracer, MATLAB..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mô tả phòng:</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                ></textarea>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                {editingRoomId ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Bạn có chắc muốn xóa phòng này?')) {
                        deleteRoom(editingRoomId);
                        setIsAddEditModalOpen(false);
                      }
                    }}
                    className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg font-semibold cursor-pointer"
                  >
                    Xóa phòng
                  </button>
                ) : (
                  <div></div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddEditModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-700 hover:bg-slate-100 font-medium cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#003B73] hover:bg-[#002d59] text-white font-semibold shadow-md cursor-pointer"
                  >
                    Lưu Phòng
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
