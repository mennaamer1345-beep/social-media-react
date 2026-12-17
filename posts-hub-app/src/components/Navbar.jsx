import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { User, LogIn, UserPlus, LogOut, Menu, X, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar({ onOpenCreatePost }) {
  const { currentUser, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navClass = ({ isActive }) =>
    `px-4 py-2 rounded-full text-sm font-bold transition-all ${
      isActive
        ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
        : 'text-neutral-300 hover:text-white'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#121212]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-[#121212] font-black text-lg shadow-lg shadow-orange-500/20">
            م
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-extrabold text-white leading-tight">منشوراتي</span>
            <span className="text-[11px] text-orange-400 font-medium">مجتمع المنشورات والتعليقات</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 bg-[#1b1b1b] border border-white/10 rounded-full p-1.5">
          <NavLink to="/" end className={navClass}>
            الرئيسية
          </NavLink>
          <NavLink to="/profile" className={navClass}>
            الملف الشخصي
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {currentUser ? (
            <>
              <button
                onClick={onOpenCreatePost}
                className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full transition-all shadow-lg shadow-orange-500/25"
              >
                <PlusCircle className="w-4 h-4" />
                <span>منشور جديد</span>
              </button>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 bg-[#1a1a1a] hover:bg-white/10 border border-white/10 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-full transition-colors"
              >
                <User className="w-4 h-4 text-orange-400" />
                <span>{currentUser.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="تسجيل الخروج"
                className="p-2.5 rounded-full bg-[#1a1a1a] hover:bg-red-500/20 border border-white/10 text-neutral-300 hover:text-red-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 bg-[#1a1a1a] hover:bg-white/10 border border-white/10 text-white text-sm font-bold px-4 py-2.5 rounded-full transition-colors"
              >
                <LogIn className="w-4 h-4 text-orange-400" />
                <span>تسجيل الدخول</span>
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-4 py-2.5 rounded-full transition-colors shadow-lg shadow-orange-500/25"
              >
                <UserPlus className="w-4 h-4" />
                <span>حساب جديد</span>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-neutral-300 hover:text-white"
          aria-label="القائمة"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#161616] border-b border-white/10 px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navClass}>
              الرئيسية
            </NavLink>
            <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={navClass}>
              الملف الشخصي
            </NavLink>
          </div>
          {currentUser ? (
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onOpenCreatePost();
                }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-2.5 rounded-full"
              >
                منشور جديد
              </button>
              <button
                onClick={handleLogout}
                className="w-full bg-[#1f1f1f] text-red-400 font-bold text-sm py-2.5 rounded-full border border-white/10"
              >
                تسجيل الخروج ({currentUser.name})
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center bg-[#1f1f1f] text-white font-bold text-sm py-2.5 rounded-full border border-white/10"
              >
                تسجيل الدخول
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center bg-orange-500 text-white font-bold text-sm py-2.5 rounded-full"
              >
                حساب جديد
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
