export type UserRole = 'lecturer' | 'admin';

export const DHHP_DEPARTMENTS = [
  'Phòng Quản trị Cơ sở vật chất và Đầu tư',
  'Khoa Toán và Khoa học tự nhiên',
  'Khoa Khoa học xã hội',
  'Khoa Công nghệ thông tin',
  'Khoa Công nghệ và kỹ thuật',
  'Khoa Xây dựng',
  'Khoa Tiểu học và mầm non',
  'Khoa Chính trị tâm lý và giáo dục thể chất',
  'Khoa Tâm lý giáo dục học',
  'Khoa Kế toán tài chính',
  'Khoa Kinh tế và Quản trị kinh doanh',
] as const;

export type DHHPDepartment = typeof DHHP_DEPARTMENTS[number];

export interface User {
  id: string;
  name: string;
  code: string; // Mã GV / Mã Admin (VD: GV-CNTT08, AD-DHHP01)
  email: string;
  role: UserRole;
  department: string; // Khoa CNTT, Khoa Toán và KHTN, Khoa KHXH...
  avatar?: string;
  phone?: string;
  status?: 'active' | 'locked';
  specialization?: string;
  createdAt?: string;
}

export type RoomType = 
  | 'physics_lab' // Phòng thí nghiệm Vật lý (Hệ thống 4 phòng: cơ, điện, quang, hiện đại)
  | 'chem_bio_lab' // Phòng thực hành Hóa học - Sinh học (Khối KHTN & Sư phạm KHTN)
  | 'vqlab_quantum' // Phòng thí nghiệm lượng tử ảo (VQLab)
  | 'it_computer_lab' // Phòng máy tính và Công nghệ thông tin
  | 'pedagogy_language_lab'; // Hệ thống phòng nghiệp vụ sư phạm và ngoại ngữ

export type RoomStatus = 'available' | 'in_use' | 'maintenance' | 'reserved';

export interface EquipmentItem {
  id: string;
  name: string;
  quantity: number;
  status: 'good' | 'fair' | 'needs_repair';
  spec?: string;
}

export interface Room {
  id: string;
  name: string;
  code: string; // VD: LAB-A101, LAB-B302
  building: string; // Khu A (171 Phan Đăng Lưu), Khu B, Khu C, Nhà Kỹ thuật Công nghệ
  floor: number;
  type: RoomType;
  capacity: number; // Số chỗ / máy
  status: RoomStatus;
  statusNote?: string;
  manager: string; // Quản lý phòng
  equipments: EquipmentItem[];
  softwareInstalled?: string[]; // Visual Studio 2022, MATLAB, Packet Tracer, Android Studio, SolidWorks...
  description: string;
  imageUrl?: string;
  acCount: number;
  projectorCount: number;
}

export type ShiftTime = 'ca_1' | 'ca_2' | 'ca_3' | 'ca_4' | 'ca_5';

export interface ShiftDefinition {
  id: ShiftTime;
  name: string;
  period: string; // Tiết 1 - 3
  timeRange: string; // 07:00 - 09:25
  startTime: string; // 07:00
  endTime: string; // 09:25
  type: 'morning' | 'afternoon' | 'evening';
}

export const SHIFTS: ShiftDefinition[] = [
  { id: 'ca_1', name: 'Ca 1', period: 'Tiết 1 - 3', timeRange: '07:00 - 09:25', startTime: '07:00', endTime: '09:25', type: 'morning' },
  { id: 'ca_2', name: 'Ca 2', period: 'Tiết 4 - 6', timeRange: '09:35 - 12:00', startTime: '09:35', endTime: '12:00', type: 'morning' },
  { id: 'ca_3', name: 'Ca 3', period: 'Tiết 7 - 9', timeRange: '13:00 - 15:25', startTime: '13:00', endTime: '15:25', type: 'afternoon' },
  { id: 'ca_4', name: 'Ca 4', period: 'Tiết 10 - 12', timeRange: '15:35 - 18:00', startTime: '15:35', endTime: '18:00', type: 'afternoon' },
  { id: 'ca_5', name: 'Ca Tối', period: 'Tiết 13 - 15', timeRange: '18:15 - 20:45', startTime: '18:15', endTime: '20:45', type: 'evening' },
];

export type BookingPurpose = 'course_practice' | 'scientific_research' | 'exam' | 'student_workshop' | 'group_study' | 'make_up_class';

export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'in_progress' | 'completed' | 'cancelled';

export interface BookingRequest {
  id: string;
  bookingCode: string; // VD: DHHP-BK-202608-001
  roomId: string;
  roomName: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  userCode: string;
  userDepartment: string;
  userPhone?: string;
  
  purpose: BookingPurpose;
  purposeDetail: string; // Chi tiết mục đích (VD: Thực hành Lập trình Web - K22 CNTT)
  subjectName?: string;
  className?: string;
  
  date: string; // YYYY-MM-DD
  shift: ShiftTime;
  attendeesCount: number;
  
  specialEquipmentRequests?: string;
  softwareRequests?: string;
  notes?: string;
  
  status: BookingStatus;
  adminNote?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedReason?: string;
  
  createdAt: string;
  
  // Check-in / Check-out status
  checkedInAt?: string;
  checkedOutAt?: string;
  deviceConditionReport?: string; // Tình trạng bàn giao thiết bị sau giờ học
  qrCodeValue?: string;
  
  // Recurring info
  isRecurring?: boolean;
  recurringWeeksCount?: number;
}

export interface NotificationItem {
  id: string;
  userId: string; // Hoặc 'all' hoặc 'admin'
  title: string;
  message: string;
  type: 'success' | 'warning' | 'info' | 'danger';
  createdAt: string;
  isRead: boolean;
  linkAction?: string;
}

export interface UsageLog {
  id: string;
  bookingId: string;
  roomId: string;
  roomName: string;
  userName: string;
  userRole: UserRole;
  userCode: string;
  date: string;
  shift: ShiftTime;
  purpose: string;
  checkInTime: string;
  checkOutTime?: string;
  attendeeCount: number;
  equipmentCondition: 'Tốt / Bình thường' | 'Có sự cố nhỏ' | 'Hỏng hóc cần sửa chữa';
  notes?: string;
}
