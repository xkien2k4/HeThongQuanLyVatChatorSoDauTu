import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  UserRole,
  Room,
  BookingRequest,
  NotificationItem,
  UsageLog,
  ShiftTime,
  SHIFTS,
  BookingPurpose,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_ROOMS,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USAGE_LOGS,
  getFormattedDate,
} from '../data/mockData';

interface ConflictCheckResult {
  hasConflict: boolean;
  conflictingBooking?: BookingRequest;
  alternativeRooms: Room[];
}

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  allUsers: User[];
  addUser: (userData: Omit<User, 'id'>) => { success: boolean; message: string; user?: User };
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  loginWithCredentials: (codeOrEmail: string, role: UserRole) => boolean;

  // Rooms
  rooms: Room[];
  addRoom: (room: Omit<Room, 'id'>) => void;
  updateRoom: (id: string, room: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  getRoomById: (id: string) => Room | undefined;

  // Bookings
  bookings: BookingRequest[];
  checkConflict: (roomId: string, date: string, shift: ShiftTime, excludeBookingId?: string) => ConflictCheckResult;
  createBooking: (bookingData: {
    roomId: string;
    purpose: BookingPurpose;
    purposeDetail: string;
    subjectName?: string;
    className?: string;
    date: string;
    shift: ShiftTime;
    attendeesCount: number;
    specialEquipmentRequests?: string;
    softwareRequests?: string;
    notes?: string;
    isRecurring?: boolean;
    recurringWeeksCount?: number;
  }) => { success: boolean; message: string; bookingId?: string };
  
  approveBooking: (bookingId: string, adminNote?: string) => void;
  rejectBooking: (bookingId: string, reason: string) => void;
  reassignBooking: (bookingId: string, newRoomId: string, adminNote?: string) => void;
  cancelBooking: (bookingId: string) => void;
  checkInBooking: (bookingId: string) => void;
  checkOutBooking: (bookingId: string, deviceReport?: string, equipmentCondition?: UsageLog['equipmentCondition']) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notif: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => void;

  // Logs
  usageLogs: UsageLog[];

  // Active View Navigation
  currentTab: 'dashboard' | 'timetable' | 'rooms' | 'approvals' | 'my-bookings' | 'history' | 'reports' | 'users';
  setCurrentTab: (tab: 'dashboard' | 'timetable' | 'rooms' | 'approvals' | 'my-bookings' | 'history' | 'reports' | 'users') => void;

  // Global modals
  isBookingModalOpen: boolean;
  openBookingModal: (preselectedRoomId?: string, preselectedDate?: string, preselectedShift?: ShiftTime) => void;
  closeBookingModal: () => void;
  bookingModalPreFill: { roomId?: string; date?: string; shift?: ShiftTime };

  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;

  // Reset demo data
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'dhhp_current_user_v2',
  USERS: 'dhhp_all_users_v2',
  ROOMS: 'dhhp_rooms_v2',
  BOOKINGS: 'dhhp_bookings_v2',
  NOTIFICATIONS: 'dhhp_notifications_v2',
  LOGS: 'dhhp_logs_v2',
};

export const normalizeDepartment = (dept?: string): string => {
  if (!dept) return 'Khoa Công nghệ thông tin';
  const trimmed = dept.trim();
  if (
    trimmed === 'Phòng Quản trị Thiết bị & Trung tâm CNTT' ||
    trimmed === 'Phòng Quản trị Thiết bị' ||
    trimmed.includes('Quản trị Thiết bị')
  ) {
    return 'Phòng Quản trị Cơ sở vật chất và Đầu tư';
  }
  if (
    trimmed === 'Khoa Khoa học Tự nhiên & Sư phạm KHTN' ||
    trimmed === 'Khoa Khoa học Tự nhiên' ||
    trimmed === 'Khoa KHTN'
  ) {
    return 'Khoa Toán và Khoa học tự nhiên';
  }
  if (trimmed === 'Khoa Công nghệ Thông tin' || trimmed === 'Khoa CNTT') {
    return 'Khoa Công nghệ thông tin';
  }
  if (trimmed === 'Khoa Sư phạm & Ngoại ngữ' || trimmed === 'Khoa Ngoại ngữ') {
    return 'Khoa Khoa học xã hội';
  }
  if (
    trimmed === 'Khoa Sư phạm' ||
    trimmed === 'Khoa Giáo dục Tiểu học & Mầm non' ||
    trimmed === 'Khoa Sư phạm & Ngoại ngữ'
  ) {
    return 'Khoa Tiểu học và mầm non';
  }
  if (
    trimmed === 'Khoa Kỹ thuật & Công nghệ' ||
    trimmed === 'Khoa Điện - Điện tử' ||
    trimmed === 'Khoa Kỹ thuật'
  ) {
    return 'Khoa Công nghệ và kỹ thuật';
  }
  if (trimmed === 'Khoa Kinh tế & Quản trị Kinh doanh') {
    return 'Khoa Kinh tế và Quản trị kinh doanh';
  }
  return trimmed;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Current user
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER) || localStorage.getItem('dhhp_current_user_v1');
    if (saved) {
      try {
        const parsed: User = JSON.parse(saved);
        return {
          ...parsed,
          department: normalizeDepartment(parsed.department),
        };
      } catch (e) {
        console.error(e);
      }
    }
    return DEMO_USERS[0]; // Default to Admin
  });

  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    if (saved) {
      try {
        const parsedList: User[] = JSON.parse(saved);
        return parsedList.map(u => ({
          ...u,
          department: normalizeDepartment(u.department),
        }));
      } catch (e) {
        console.error(e);
      }
    }
    return DEMO_USERS;
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROOMS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_ROOMS;
  });

  const [bookings, setBookings] = useState<BookingRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_BOOKINGS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [usageLogs, setUsageLogs] = useState<UsageLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_USAGE_LOGS;
  });

  const [currentTab, setCurrentTab] = useState<'dashboard' | 'timetable' | 'rooms' | 'approvals' | 'my-bookings' | 'history' | 'reports' | 'users'>('dashboard');

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingModalPreFill, setBookingModalPreFill] = useState<{ roomId?: string; date?: string; shift?: ShiftTime }>({});
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(usageLogs));
  }, [usageLogs]);

  // User CRUD for Admin
  const addUser = (userData: Omit<User, 'id'>) => {
    const trimmedCode = userData.code.trim().toUpperCase();
    const trimmedEmail = userData.email.trim().toLowerCase();

    // Check if code or email already exists
    const isExistCode = allUsers.some(
      (u) => u.code.trim().toUpperCase() === trimmedCode
    );
    if (isExistCode) {
      return {
        success: false,
        message: `Mã Giảng viên / Cán bộ "${trimmedCode}" đã tồn tại trong hệ thống. Vui lòng kiểm tra lại.`,
      };
    }

    const isExistEmail = allUsers.some(
      (u) => u.email.trim().toLowerCase() === trimmedEmail
    );
    if (isExistEmail) {
      return {
        success: false,
        message: `Email "${trimmedEmail}" đã được sử dụng cho một tài khoản khác.`,
      };
    }

    const newUser: User = {
      ...userData,
      id: `user_${Date.now()}`,
      code: trimmedCode,
      email: trimmedEmail,
      status: userData.status || 'active',
      createdAt: userData.createdAt || new Date().toISOString().split('T')[0],
      avatar:
        userData.avatar ||
        `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
    };

    setAllUsers((prev) => [newUser, ...prev]);

    // Admin Notification
    addNotification({
      userId: 'admin',
      title: 'Đã tạo thành công tài khoản Giảng viên mới',
      message: `Đã cấp tài khoản cho ${newUser.name} (${newUser.code} - ${newUser.department}). Giảng viên có thể đăng nhập để đăng ký phòng ngay.`,
      type: 'success',
    });

    return {
      success: true,
      message: `Đã thêm tài khoản cho giảng viên ${newUser.name} (${newUser.code}) thành công!`,
      user: newUser,
    };
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
    if (currentUser.id === id) {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }
  };

  const deleteUser = (id: string) => {
    setAllUsers((prev) => prev.filter((u) => u.id !== id));
  };

  // Switch role quickly
  const switchRole = (role: UserRole) => {
    const found = allUsers.find((u) => u.role === role);
    if (found) {
      setCurrentUser(found);
      if (role !== 'admin' && (currentTab === 'approvals' || currentTab === 'reports' || currentTab === 'users')) {
        setCurrentTab('dashboard');
      }
    }
  };

  const loginWithCredentials = (codeOrEmail: string, role: UserRole) => {
    const trimmed = codeOrEmail.trim().toLowerCase();
    const found = allUsers.find(
      (u) =>
        u.role === role &&
        (u.code.toLowerCase() === trimmed ||
          u.email.toLowerCase() === trimmed ||
          u.name.toLowerCase().includes(trimmed))
    );

    if (found) {
      setCurrentUser(found);
      if (role !== 'admin' && (currentTab === 'approvals' || currentTab === 'reports' || currentTab === 'users')) {
        setCurrentTab('dashboard');
      }
      setIsLoginModalOpen(false);
      return true;
    }

    // If not found in current list, create a dynamic user for testing
    const newUser: User = {
      id: `user_${Date.now()}`,
      name: codeOrEmail.includes('@') ? codeOrEmail.split('@')[0].toUpperCase() : `Cán bộ / GV ${codeOrEmail}`,
      code: codeOrEmail.toUpperCase(),
      email: codeOrEmail.includes('@') ? codeOrEmail : `${codeOrEmail.toLowerCase()}@dhhp.edu.vn`,
      role,
      department: role === 'admin' ? 'Phòng Quản trị Cơ sở vật chất và Đầu tư' : 'Khoa Công nghệ thông tin',
      phone: '0912.000.888',
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    };
    setAllUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    if (role !== 'admin' && (currentTab === 'approvals' || currentTab === 'reports' || currentTab === 'users')) {
      setCurrentTab('dashboard');
    }
    setIsLoginModalOpen(false);
    return true;
  };

  // Rooms CRUD
  const addRoom = (roomData: Omit<Room, 'id'>) => {
    const newRoom: Room = {
      ...roomData,
      id: `room_${Date.now()}`,
    };
    setRooms((prev) => [newRoom, ...prev]);
    addNotification({
      userId: 'all',
      title: 'Đã thêm phòng thực hành mới',
      message: `Phòng ${newRoom.code} - ${newRoom.name} đã được thêm vào danh mục cơ sở vật chất.`,
      type: 'info',
    });
  };

  const updateRoom = (id: string, updatedFields: Partial<Room>) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          return { ...r, ...updatedFields };
        }
        return r;
      })
    );
  };

  const deleteRoom = (id: string) => {
    const room = rooms.find((r) => r.id === id);
    setRooms((prev) => prev.filter((r) => r.id !== id));
    if (room) {
      addNotification({
        userId: 'admin',
        title: 'Đã gỡ bỏ phòng thực hành',
        message: `Phòng ${room.code} đã được xóa khỏi hệ thống.`,
        type: 'warning',
      });
    }
  };

  const getRoomById = (id: string) => rooms.find((r) => r.id === id);

  // CONFLICT CHECK ENGINE
  const checkConflict = (
    roomId: string,
    date: string,
    shift: ShiftTime,
    excludeBookingId?: string
  ): ConflictCheckResult => {
    // 1. Check if room is under maintenance
    const targetRoom = rooms.find((r) => r.id === roomId);
    if (targetRoom && targetRoom.status === 'maintenance') {
      const altRooms = rooms.filter(
        (r) =>
          r.id !== roomId &&
          r.status !== 'maintenance' &&
          r.type === targetRoom.type &&
          r.capacity >= targetRoom.capacity * 0.7
      );
      return {
        hasConflict: true,
        conflictingBooking: {
          id: 'maintenance_conflict',
          bookingCode: 'MAINTENANCE',
          roomId: targetRoom.id,
          roomName: targetRoom.name,
          userId: 'system',
          userName: 'Hệ thống Bảo trì ĐHHP',
          userRole: 'admin',
          userCode: 'SYS',
          userDepartment: 'Phòng Thiết bị',
          purpose: 'course_practice',
          purposeDetail: targetRoom.statusNote || 'Phòng đang trong kế hoạch sửa chữa/bảo dưỡng thiết bị.',
          date,
          shift,
          attendeesCount: 0,
          status: 'rejected',
          createdAt: new Date().toISOString(),
        },
        alternativeRooms: altRooms,
      };
    }

    // 2. Check active/approved/pending/in_progress bookings on the same room + date + shift
    const conflict = bookings.find((b) => {
      if (excludeBookingId && b.id === excludeBookingId) return false;
      if (b.status === 'cancelled' || b.status === 'rejected') return false;
      return b.roomId === roomId && b.date === date && b.shift === shift;
    });

    if (conflict) {
      // Find suitable alternative available rooms with similar capacity & type
      const bookedRoomIds = bookings
        .filter((b) => b.date === date && b.shift === shift && b.status !== 'cancelled' && b.status !== 'rejected')
        .map((b) => b.roomId);

      const altRooms = rooms.filter((r) => {
        if (r.id === roomId) return false;
        if (r.status === 'maintenance') return false;
        if (bookedRoomIds.includes(r.id)) return false;
        return true;
      });

      return {
        hasConflict: true,
        conflictingBooking: conflict,
        alternativeRooms: altRooms,
      };
    }

    // No conflict, but provide alternatives just in case
    return {
      hasConflict: false,
      alternativeRooms: [],
    };
  };

  // Create booking
  const createBooking = (bookingData: {
    roomId: string;
    purpose: BookingPurpose;
    purposeDetail: string;
    subjectName?: string;
    className?: string;
    date: string;
    shift: ShiftTime;
    attendeesCount: number;
    specialEquipmentRequests?: string;
    softwareRequests?: string;
    notes?: string;
    isRecurring?: boolean;
    recurringWeeksCount?: number;
  }) => {
    const room = rooms.find((r) => r.id === bookingData.roomId);
    if (!room) {
      return { success: false, message: 'Phòng thực hành không tồn tại!' };
    }

    // Check conflict for primary date
    const conflictCheck = checkConflict(bookingData.roomId, bookingData.date, bookingData.shift);
    if (conflictCheck.hasConflict) {
      const conf = conflictCheck.conflictingBooking;
      return {
        success: false,
        message: `Phòng ${room.code} đã có lịch đặt trong ${SHIFTS.find((s) => s.id === bookingData.shift)?.name} ngày ${bookingData.date} bởi ${conf?.userName} (${conf?.purposeDetail}). Vui lòng chọn ca khác hoặc phòng khác!`,
      };
    }

    const createdBookings: BookingRequest[] = [];
    const weeksCount = bookingData.isRecurring && bookingData.recurringWeeksCount ? bookingData.recurringWeeksCount : 1;

    for (let i = 0; i < weeksCount; i++) {
      const baseDate = new Date(bookingData.date);
      baseDate.setDate(baseDate.getDate() + i * 7);
      const curDateStr = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(
        baseDate.getDate()
      ).padStart(2, '0')}`;

      // Check conflict for future recurring weeks
      if (i > 0) {
        const subConflict = checkConflict(bookingData.roomId, curDateStr, bookingData.shift);
        if (subConflict.hasConflict) {
          continue; // Skip conflicted week or handle partially
        }
      }

      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const newBooking: BookingRequest = {
        id: `bk_${Date.now()}_${i}`,
        bookingCode: `DHHP-BK-${curDateStr.replace(/-/g, '').slice(4)}-${randomSuffix}`,
        roomId: room.id,
        roomName: `${room.code}: ${room.name}`,
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentUser.role,
        userCode: currentUser.code,
        userDepartment: currentUser.department,
        userPhone: currentUser.phone,
        purpose: bookingData.purpose,
        purposeDetail: bookingData.purposeDetail,
        subjectName: bookingData.subjectName,
        className: bookingData.className,
        date: curDateStr,
        shift: bookingData.shift,
        attendeesCount: bookingData.attendeesCount,
        specialEquipmentRequests: bookingData.specialEquipmentRequests,
        softwareRequests: bookingData.softwareRequests,
        notes: bookingData.notes,
        // Lecturer regular course practice may auto-approve if configured, or default to pending
        status: currentUser.role === 'admin' ? 'approved' : 'pending',
        approvedBy: currentUser.role === 'admin' ? currentUser.name : undefined,
        approvedAt: currentUser.role === 'admin' ? new Date().toISOString().slice(0, 16).replace('T', ' ') : undefined,
        qrCodeValue: `DHHP-CHECKIN-${room.code}-${curDateStr}-${bookingData.shift}`,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        isRecurring: bookingData.isRecurring,
        recurringWeeksCount: bookingData.recurringWeeksCount,
      };

      createdBookings.push(newBooking);
    }

    setBookings((prev) => [...createdBookings, ...prev]);

    // Send notification
    if (currentUser.role === 'admin') {
      addNotification({
        userId: 'all',
        title: 'Phòng đã được xếp lịch trực tiếp',
        message: `Lịch thực hành tại phòng ${room.code} ngày ${bookingData.date} đã được kích hoạt.`,
        type: 'success',
      });
    } else {
      addNotification({
        userId: 'admin',
        title: 'Đơn đăng ký phòng thực hành mới',
        message: `${currentUser.name} (${currentUser.code}) vừa gửi yêu cầu đặt phòng ${room.code} ngày ${bookingData.date}.`,
        type: 'info',
      });
    }

    return {
      success: true,
      message: `Đã gửi thành công ${createdBookings.length} yêu cầu đăng ký phòng!`,
      bookingId: createdBookings[0]?.id,
    };
  };

  // APPROVE
  const approveBooking = (bookingId: string, adminNote?: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'approved',
            adminNote: adminNote || 'Ban Quản trị Phòng máy & Thiết bị ĐHHP đã phê duyệt.',
            approvedBy: currentUser.name,
            approvedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            qrCodeValue: b.qrCodeValue || `DHHP-CHECKIN-${b.roomId}-${b.date}-${b.shift}`,
          };
        }
        return b;
      })
    );

    addNotification({
      userId: booking.userId,
      title: 'Đơn đặt phòng đã được PHÊ DUYỆT! 🎉',
      message: `Yêu cầu đặt phòng ${booking.roomName} ngày ${booking.date} (${SHIFTS.find((s) => s.id === booking.shift)?.name}) đã được duyệt. Bạn có thể sử dụng mã QR để nhận phòng.`,
      type: 'success',
    });
  };

  // REJECT
  const rejectBooking = (bookingId: string, reason: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'rejected',
            rejectedReason: reason,
            approvedBy: currentUser.name,
          };
        }
        return b;
      })
    );

    addNotification({
      userId: booking.userId,
      title: 'Yêu cầu đặt phòng bị từ chối ⚠️',
      message: `Đơn đặt phòng ${booking.roomName} ngày ${booking.date} chưa được duyệt. Lý do: ${reason}`,
      type: 'danger',
    });
  };

  // REASSIGN ROOM
  const reassignBooking = (bookingId: string, newRoomId: string, adminNote?: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    const newRoom = rooms.find((r) => r.id === newRoomId);
    if (!booking || !newRoom) return;

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            roomId: newRoom.id,
            roomName: `${newRoom.code}: ${newRoom.name}`,
            status: 'approved',
            adminNote: adminNote || `Admin đã tự động điều phối chuyển sang phòng ${newRoom.code} để đảm bảo trang thiết bị phù hợp.`,
            approvedBy: currentUser.name,
            approvedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            qrCodeValue: `DHHP-CHECKIN-${newRoom.code}-${b.date}-${b.shift}`,
          };
        }
        return b;
      })
    );

    addNotification({
      userId: booking.userId,
      title: 'Đã đổi phòng thực hành & Phê duyệt ✅',
      message: `Yêu cầu đặt phòng ngày ${booking.date} của bạn đã được chuyển sang phòng mới: ${newRoom.code} - ${newRoom.name}.`,
      type: 'info',
    });
  };

  // CANCEL
  const cancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return { ...b, status: 'cancelled' };
        }
        return b;
      })
    );
  };

  // CHECK IN
  const checkInBooking = (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const timeStr = new Date().toTimeString().slice(0, 8);
    const fullTime = `${booking.date} ${timeStr}`;

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'in_progress',
            checkedInAt: fullTime,
          };
        }
        return b;
      })
    );

    // Update room status to in_use
    updateRoom(booking.roomId, { status: 'in_use' });

    addNotification({
      userId: booking.userId,
      title: 'Check-in nhận phòng thành công',
      message: `Bạn đã check-in tại ${booking.roomName} lúc ${timeStr}. Vui lòng bảo quản trang thiết bị cẩn thận!`,
      type: 'success',
    });
  };

  // CHECK OUT & HANDOVER
  const checkOutBooking = (
    bookingId: string,
    deviceReport?: string,
    equipmentCondition: UsageLog['equipmentCondition'] = 'Tốt / Bình thường'
  ) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const timeStr = new Date().toTimeString().slice(0, 8);
    const fullTime = `${booking.date} ${timeStr}`;

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'completed',
            checkedOutAt: fullTime,
            deviceConditionReport: deviceReport || 'Bàn giao thiết bị đầy đủ, phòng sạch sẽ.',
          };
        }
        return b;
      })
    );

    // Update room status back to available
    updateRoom(booking.roomId, { status: 'available' });

    // Add usage log
    const newLog: UsageLog = {
      id: `log_${Date.now()}`,
      bookingId: booking.id,
      roomId: booking.roomId,
      roomName: booking.roomName,
      userName: booking.userName,
      userRole: booking.userRole,
      userCode: booking.userCode,
      date: booking.date,
      shift: booking.shift,
      purpose: booking.purposeDetail,
      checkInTime: booking.checkedInAt || `${booking.date} 07:00:00`,
      checkOutTime: fullTime,
      attendeeCount: booking.attendeesCount,
      equipmentCondition: equipmentCondition,
      notes: deviceReport,
    };
    setUsageLogs((prev) => [newLog, ...prev]);

    addNotification({
      userId: 'admin',
      title: 'Bàn giao phòng hoàn tất',
      message: `${booking.userName} đã hoàn thành buổi thực hành tại ${booking.roomName}. Tình trạng: ${equipmentCondition}.`,
      type: 'info',
    });
  };

  // Notification helpers
  const addNotification = (notif: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => {
    const newItem: NotificationItem = {
      ...notif,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      isRead: false,
    };
    setNotifications((prev) => [newItem, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadNotificationsCount = notifications.filter(
    (n) => !n.isRead && (n.userId === currentUser.id || n.userId === 'all' || (n.userId === 'admin' && currentUser.role === 'admin'))
  ).length;

  // Modal helpers
  const openBookingModal = (preselectedRoomId?: string, preselectedDate?: string, preselectedShift?: ShiftTime) => {
    setBookingModalPreFill({
      roomId: preselectedRoomId,
      date: preselectedDate || getFormattedDate(0),
      shift: preselectedShift || 'ca_1',
    });
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setBookingModalPreFill({});
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.ROOMS);
    localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.LOGS);
    setCurrentUser(DEMO_USERS[0]);
    setAllUsers(DEMO_USERS);
    setRooms(INITIAL_ROOMS);
    setBookings(INITIAL_BOOKINGS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setUsageLogs(INITIAL_USAGE_LOGS);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        allUsers,
        addUser,
        updateUser,
        deleteUser,
        loginWithCredentials,
        rooms,
        addRoom,
        updateRoom,
        deleteRoom,
        getRoomById,
        bookings,
        checkConflict,
        createBooking,
        approveBooking,
        rejectBooking,
        reassignBooking,
        cancelBooking,
        checkInBooking,
        checkOutBooking,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        usageLogs,
        currentTab,
        setCurrentTab,
        isBookingModalOpen,
        openBookingModal,
        closeBookingModal,
        bookingModalPreFill,
        isLoginModalOpen,
        setIsLoginModalOpen,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
