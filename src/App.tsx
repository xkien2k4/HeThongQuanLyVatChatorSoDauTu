import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { TimetableView } from './components/TimetableView';
import { RoomCatalogView } from './components/RoomCatalogView';
import { ApprovalManagementView } from './components/ApprovalManagementView';
import { MyBookingsView } from './components/MyBookingsView';
import { UsageHistoryView } from './components/UsageHistoryView';
import { ReportsAnalyticsView } from './components/ReportsAnalyticsView';
import { UserManagementView } from './components/UserManagementView';
import { BookingFormModal } from './components/BookingFormModal';
import { LoginModal } from './components/LoginModal';
import { DhhpLogo } from './components/DhhpLogo';
import { School, MapPin, Phone, Mail, ShieldCheck, Sparkles, ShieldAlert, ArrowLeft } from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentTab, currentUser, setCurrentTab } = useApp();

  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col font-sans text-slate-800 selection:bg-sky-500 selection:text-white">
      {/* Header Navigation */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {currentTab === 'dashboard' && <DashboardView />}
        {currentTab === 'timetable' && <TimetableView />}
        {currentTab === 'rooms' && <RoomCatalogView />}
        {currentTab === 'approvals' && (
          currentUser.role === 'admin' ? (
            <ApprovalManagementView />
          ) : (
            <div className="bg-white rounded-2xl border border-sky-100 p-8 text-center max-w-lg mx-auto my-12 shadow-xs space-y-4">
              <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto border border-rose-100">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Quyền Truy Cập Hạn Chế</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chức năng <strong>Duyệt đặt phòng</strong> chỉ dành riêng cho Quản trị viên (Ban Quản lý Thiết bị ĐHHP).
              </p>
              <button
                type="button"
                onClick={() => setCurrentTab('dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại Trang tổng quan</span>
              </button>
            </div>
          )
        )}
        {currentTab === 'my-bookings' && <MyBookingsView />}
        {currentTab === 'history' && <UsageHistoryView />}
        {currentTab === 'reports' && (
          currentUser.role === 'admin' ? (
            <ReportsAnalyticsView />
          ) : (
            <div className="bg-white rounded-2xl border border-sky-100 p-8 text-center max-w-lg mx-auto my-12 shadow-xs space-y-4">
              <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto border border-rose-100">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Quyền Truy Cập Hạn Chế</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chức năng <strong>Báo cáo & Thống kê tần suất khai thác</strong> chỉ dành riêng cho Quản trị viên.
              </p>
              <button
                type="button"
                onClick={() => setCurrentTab('dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại Trang tổng quan</span>
              </button>
            </div>
          )
        )}
        {currentTab === 'users' && (
          currentUser.role === 'admin' ? (
            <UserManagementView />
          ) : (
            <div className="bg-white rounded-2xl border border-sky-100 p-8 text-center max-w-lg mx-auto my-12 shadow-xs space-y-4">
              <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto border border-rose-100">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Quyền Truy Cập Hạn Chế</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chức năng <strong>Quản lý tài khoản Giảng viên</strong> chỉ dành riêng cho Quản trị viên.
              </p>
              <button
                type="button"
                onClick={() => setCurrentTab('dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại Trang tổng quan</span>
              </button>
            </div>
          )
        )}
      </main>

      {/* Global Modals */}
      <BookingFormModal />
      <LoginModal />

      {/* University Footer - Elegant White & Ocean Blue Style */}
      <footer className="bg-white text-slate-600 text-xs border-t border-sky-100 mt-12 py-8 px-4 sm:px-6 shadow-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-sky-100">
          <div>
            <div className="flex items-center gap-2 mb-2 text-sky-900 font-bold text-sm">
              <DhhpLogo className="w-8 h-8" />
              <span>TRƯỜNG ĐẠI HỌC HẢI PHÒNG</span>
            </div>
            <p className="text-slate-500 leading-relaxed text-[11px]">
              Hệ thống Quản lý và Điều phối Phòng Thực hành - Thí nghiệm chuyên dụng trực thuộc Phòng Quản trị Cơ sở vật chất và Đầu tư.
            </p>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <span className="font-bold text-sky-900 block text-xs mb-1">LIÊN HỆ & ĐỊA ĐIỂM</span>
            <p className="flex items-center gap-2 text-slate-600">
              <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>Trụ sở chính: Số 171 Phan Đăng Lưu, Quận Kiến An, TP. Hải Phòng</span>
            </p>
            <p className="flex items-center gap-2 text-slate-600">
              <Phone className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>Hotline kỹ thuật & CSVC: 0225.3876.543 - 0912.345.678</span>
            </p>
            <p className="flex items-center gap-2 text-slate-600">
              <Mail className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>Email: csvc@dhhp.edu.vn</span>
            </p>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <span className="font-bold text-sky-900 block text-xs mb-1">QUY ĐỊNH AN TOÀN PHÒNG MÁY</span>
            <p className="text-slate-600 flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>Tuân thủ quy trình check-in nhận phòng và bàn giao thiết bị sau mỗi ca học.</span>
            </p>
            <p className="text-slate-600 flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>Ngắt nguồn điện máy tính, tắt điều hòa và máy chiếu trước khi rời khỏi phòng.</span>
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-4 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[11px] gap-2">
          <span>Bản quyền thuộc Nguyễn Vũ Xuân Kiên . Contact 0334613184 . Khoa Công nghệ thông tin Đại học Hải Phòng</span>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
