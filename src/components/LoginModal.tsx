import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, DHHP_DEPARTMENTS } from '../types';
import { DhhpLogo } from './DhhpLogo';
import {
  Shield,
  GraduationCap,
  Lock,
  Mail,
  School,
  X,
  HelpCircle
} from 'lucide-react';

export const LoginModal: React.FC = () => {
  const { isLoginModalOpen, setIsLoginModalOpen, loginWithCredentials } = useApp();
  
  const [selectedRole, setSelectedRole] = useState<UserRole>('lecturer');
  const [identifier, setIdentifier] = useState('GV-CNTT08');
  const [password, setPassword] = useState('••••••••');
  const [department, setDepartment] = useState<string>(DHHP_DEPARTMENTS[3]); // Khoa Công nghệ thông tin
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isLoginModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Vui lòng nhập Mã Cán bộ / Email đăng nhập');
      return;
    }

    const success = loginWithCredentials(identifier.trim(), selectedRole);
    if (success) {
      setErrorMsg('');
      setIsLoginModalOpen(false);
    } else {
      setErrorMsg('Đăng nhập không thành công, vui lòng thử lại');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-xl border border-sky-100 w-full max-w-lg overflow-hidden animate-in zoom-in-95">
        {/* Header with DHHP branding */}
        <div className="bg-white border-b border-sky-100 p-6 relative">
          <button
            type="button"
            onClick={() => setIsLoginModalOpen(false)}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-sky-50 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <DhhpLogo className="w-12 h-12" />
            <div>
              <p className="text-xs uppercase tracking-wider text-sky-700 font-semibold">
                TRƯỜNG ĐẠI HỌC HẢI PHÒNG
              </p>
              <h2 className="text-xl font-bold text-slate-900">Đăng Nhập Cổng Quản Lý Phòng Thực Hành</h2>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Cổng xác thực dành cho Giảng viên và Cán bộ Quản trị Phòng máy & Thiết bị ĐHHP.
          </p>
        </div>

        {/* Real Form Body */}
        <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
          {/* Role selector tabs */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Bạn đang đăng nhập với tư cách:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('lecturer');
                  setIdentifier('GV-CNTT08');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  selectedRole === 'lecturer'
                    ? 'border-sky-600 bg-sky-50 text-sky-700 font-semibold'
                    : 'border-sky-200 text-slate-600 hover:bg-sky-50/50'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Giảng viên</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('admin');
                  setIdentifier('AD-DHHP01');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  selectedRole === 'admin'
                    ? 'border-rose-600 bg-rose-50 text-rose-700 font-semibold'
                    : 'border-sky-200 text-slate-600 hover:bg-sky-50/50'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>Admin / Lab</span>
              </button>
            </div>
          </div>

          {/* Identifier field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {selectedRole === 'lecturer'
                ? 'Mã Giảng viên (CB-GV) hoặc Email ĐHHP'
                : 'Mã Tài khoản Cán bộ Quản trị'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  selectedRole === 'lecturer'
                    ? 'VD: GV-CNTT08 hoặc nam.nv@dhhp.edu.vn'
                    : 'VD: AD-DHHP01'
                }
                className="w-full pl-9 pr-3 py-2 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none bg-white"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Mật khẩu</label>
              <a href="#forgot" onClick={(e) => e.preventDefault()} className="text-[11px] text-sky-600 hover:underline">
                Quên mật khẩu?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none bg-white"
              />
            </div>
          </div>

          {/* Department selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Đơn vị / Khoa trực thuộc
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <School className="w-4 h-4" />
              </div>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-sky-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none bg-white"
              >
                {DHHP_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-sky-300 text-sky-600 focus:ring-sky-500"
              />
              <span className="text-xs text-slate-600">Ghi nhớ đăng nhập trên thiết bị này</span>
            </label>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs border border-rose-200">
              {errorMsg}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm text-white bg-sky-600 hover:bg-sky-700 shadow-xs transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>Đăng Nhập Vào Hệ Thống DHHP</span>
          </button>
        </form>

        {/* Footer Support Info */}
        <div className="bg-slate-50/70 px-6 py-3 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            Hỗ trợ kỹ thuật: Phòng CNTT - ĐT: 0225.3876.543
          </span>
          <span className="text-slate-400">Phiên bản v2.6.0-DHHP</span>
        </div>
      </div>
    </div>
  );
};
