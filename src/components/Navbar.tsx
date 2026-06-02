import { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { LogOut, User, ShoppingCart, ShieldCheck, Landmark, Compass, Sparkles, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import SMKN46Logo from './SMKN46Logo.js';

interface NavbarProps {
  onToggleSidebar?: () => void;
  onOpenCart?: () => void;
}

export default function Navbar({ onToggleSidebar, onOpenCart }: NavbarProps) {
  const { user, switchProfileDirectly, logout, cart } = useApp();
  // Cart total items count
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-100 shadow-sm px-4 md:px-8 py-3.5 flex items-center justify-between print:hidden">
      {/* Brand area */}
      <div className="flex items-center space-x-3.5">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition"
        >
          <Menu size={20} />
        </button>

        <Link to="/" className="flex items-center space-x-2.5">
          <SMKN46Logo size={36} />
          <span className="font-extrabold text-lg text-slate-800 tracking-tight font-sans">
            Koperasi Sekolah
          </span>
        </Link>
      </div>

      {/* Utilities & user account */}
      {user ? (
        <div className="flex items-center space-x-3 md:space-x-4">
          
          {/* Guru Cart Button */}
          {user.role === 'guru' && onOpenCart && (
            <button
              onClick={onOpenCart}
              className="relative p-2.5 hover:bg-slate-100 rounded-full text-slate-700 hover:text-black transition cursor-pointer"
            >
              <ShoppingCart size={21} />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Profile Badge Indicator */}
          <div className="hidden sm:flex items-center space-x-2 border-l border-slate-200 pl-4 py-1.5">
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-800 leading-tight">{user.full_name}</p>
              <p className="text-[10px] text-slate-400 font-mono font-medium leading-none capitalize">{user.role}</p>
            </div>
            <div className="h-9 w-9 bg-slate-200 rounded-full flex items-center justify-center text-slate-700 font-bold border border-white shadow-sm font-display text-sm">
              {user.full_name.charAt(0)}
            </div>
          </div>

          {/* Signout key */}
          <button
            onClick={() => logout()}
            className="p-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-500 text-slate-500 rounded-xl transition cursor-pointer"
            title="Keluar Sesi"
          >
            <LogOut size={18} />
          </button>

        </div>
      ) : (
        <span className="text-xs font-medium text-slate-400">Sandbox Preview Active</span>
      )}
    </header>
  );
}
