import { useApp } from '../context/AppContext.js';
import { NavLink, useLocation } from 'react-router-dom';
import SMKN46Logo from './SMKN46Logo.js';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  LineChart,
  Warehouse,
  PiggyBank,
  History,
  FileText,
  Briefcase,
  X,
  Compass,
  CornerDownRight
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useApp();
  const location = useLocation();

  if (!user) return null;

  // Compile nav links based on role
  const getNavLinks = () => {
    switch (user.role) {
      case 'admin':
        return [
          { to: '/admin/dashboard', label: 'Dashboard Admin', icon: LayoutDashboard },
          { to: '/admin/products', label: 'Kelola Produk', icon: ShoppingBag },
          { to: '/admin/users', label: 'Manajemen Anggota', icon: Users },
          { to: '/admin/loans', label: 'Verifikasi Pinjaman', icon: Briefcase },
          { to: '/admin/reports', label: 'Laporan Umum', icon: FileText },
        ];
      case 'bendahara':
        return [
          { to: '/bendahara/dashboard', label: 'Dashboard Bendahara', icon: LayoutDashboard },
          { to: '/bendahara/finance', label: 'Keuangan Kas', icon: LineChart },
          { to: '/bendahara/stock', label: 'Stok Sediaan', icon: Warehouse },
          { to: '/bendahara/reports', label: 'Laporan Keuangan', icon: FileText },
        ];
      case 'guru':
      case 'ketua':
        return [
          { to: '/guru/dashboard', label: 'Dashboard Guru', icon: LayoutDashboard },
          { to: '/guru/products', label: 'Belanja Koperasi', icon: ShoppingBag },
          { to: '/guru/invest', label: 'Simpanan', icon: PiggyBank },
          { to: '/guru/pinjam', label: 'Pinjam Uang', icon: Briefcase },
          { to: '/guru/history', label: 'Riwayat Transaksi', icon: History },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile background shade overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/15 backdrop-blur-xs lg:hidden print:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 md:w-72 bg-white border-r border-slate-100 p-6 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:sticky lg:top-[69px] lg:h-[calc(100vh-69px)] lg:z-10 print:hidden`}
      >
        <div className="space-y-6">
          {/* Header section for mobile only */}
          <div className="flex items-center justify-between lg:hidden border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-2.5">
              <SMKN46Logo size={32} />
              <span className="font-extrabold text-slate-800 tracking-tight text-sm">Koperasi Sekolah</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition"
            >
              <X size={18} />
            </button>
          </div>

          {/* User profile Summary card */}
          <div className="flex flex-col items-center pt-2 pb-6">
            <div className="h-20 w-20 bg-slate-100 text-slate-800 rounded-full flex items-center justify-center font-semibold text-3xl shadow-sm mb-3">
              {user.full_name.charAt(0)}
            </div>
            <div className="text-center">
              <h4 className="font-semibold text-sm text-slate-900 leading-tight">{user.full_name}</h4>
              <p className="text-[11px] text-slate-500 leading-tight font-sans mt-0.5">{user.email}</p>
              <span className="inline-block mt-2 px-3 py-1 text-[9px] font-semibold tracking-wide uppercase text-slate-700 bg-slate-100 rounded-full">
                {user.role} Member
              </span>
            </div>
          </div>

          {/* Navigation Links list */}
          <div className="space-y-1.5">
            <nav className="space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;

                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={onClose}
                    className={`flex items-center space-x-3 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-black text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-black border border-transparent cursor-pointer'
                    }`}
                  >
                    <Icon size={18} className={isActive ? 'text-white' : 'text-slate-500'} />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Footer Area - Logo & attribution */}
        <div className="pt-4 border-t border-slate-100 text-left">
          <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
            <CornerDownRight size={10} className="text-slate-300" />
            <span>Koperasi Sekolah</span>
          </div>
          <p className="text-[9px] text-slate-300 mt-0.5 leading-tight">
            Designed under Apple Minimalist Style. Simpanan, Belanja, dan Manajemen Terbuka.
          </p>
        </div>
      </aside>
    </>
  );
}
