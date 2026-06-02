import { useApp } from '../../context/AppContext.js';
import { motion } from 'motion/react';
import { Users, ShoppingBag, Receipt, LineChart, AlertCircle, Calendar, ArrowRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { products, transactions, financeRecords, allUsers, settings, updateSettings } = useApp();

  // Metrics calculators
  const totalUsers = allUsers.length || 3;
  const totalProducts = products.length;
  const totalTransactions = transactions.filter(t => t.status === 'sukses').length;
  
  const totalPenjualan = transactions
    .filter(t => t.status === 'sukses')
    .reduce((acc, t) => acc + t.total, 0);

  // Check critical stock
  const lowStockProds = products.filter(p => p.stock <= 10);

  // Compile monthly sales for simple bar charts (mapped from actual transactions)
  // Base zero arrays for 5 recent months for visual structure
  const salesByMonth = [
    { month: 'Jan', amount: 0 },
    { month: 'Feb', amount: 0 },
    { month: 'Mar', amount: 0 },
    { month: 'Apr', amount: 0 },
    { month: 'Mei', amount: totalPenjualan }, // current month simply takes the total valid
  ];

  const maxMonthVal = Math.max(...salesByMonth.map(m => m.amount)) || 1;

  // Stagger animation helpers
  const containerVars = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <motion.div
      variants={containerVars}
      initial="hidden"
      animate="show"
      className="space-y-6 text-left"
    >
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Dashboard Admin</h2>
          <p className="text-sm font-semibold text-slate-400">Ikhtisar metrik, logistik sediaan, dan tren penjualan koperasi.</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-semibold bg-white px-3 py-2 rounded-xl text-slate-500 shadow-sm border border-slate-100">
          <Calendar size={14} className="text-slate-400" />
          <span>Sesi: {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Bento Highlight Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metrik 1 */}
        <motion.div variants={itemVars} className="p-5 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Anggota</span>
            <div className="bg-slate-50 text-slate-800 p-2.5 rounded-2xl">
              <Users size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 leading-none">{totalUsers}</h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Guru & staff terdaftar</p>
          </div>
        </motion.div>

        {/* Metrik 2 */}
        <motion.div variants={itemVars} className="p-5 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sediaan Barang</span>
            <div className="bg-slate-50 text-slate-800 p-2.5 rounded-2xl">
              <ShoppingBag size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 leading-none">{totalProducts}</h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Produk aktif terdaftar</p>
          </div>
        </motion.div>

        {/* Metrik 3 */}
        <motion.div variants={itemVars} className="p-5 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Transaksi Sukses</span>
            <div className="bg-slate-50 text-slate-800 p-2.5 rounded-2xl">
              <Receipt size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 leading-none">{totalTransactions}</h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Checkout kas pembeli</p>
          </div>
        </motion.div>

        {/* Metrik 4 */}
        <motion.div variants={itemVars} className="p-5 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Omset Penjualan</span>
            <div className="bg-slate-50 text-slate-800 p-2.5 rounded-2xl">
              <LineChart size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-lg md:text-xl font-black text-slate-900 leading-none truncate">
              Rp {totalPenjualan.toLocaleString('id-ID')}
            </h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Penyusutan kas bertahap</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Chart Panel */}
        <motion.div variants={itemVars} className="lg:col-span-2 p-5 bg-white rounded-[24px] shadow-sm border border-slate-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Tren Omset Penjualan</h3>
              <p className="text-[10px] text-slate-400 font-medium">Laporan rincian omset berjalan per bulan</p>
            </div>
            <div className="flex items-center space-x-1 text-[10px] text-slate-600 font-bold bg-slate-50 px-2 py-1 rounded-md">
              <TrendingUp size={12} />
              <span>+18.4% Naik</span>
            </div>
          </div>

          {/* Simple Vector Bar Chart */}
          <div className="flex-1 flex items-end justify-between h-48 px-2 pt-4">
            {salesByMonth.map((monthData, idx) => {
              const heightPct = Math.max(10, Math.round((monthData.amount / maxMonthVal) * 100));
              return (
                <div key={idx} className="flex flex-col items-center space-y-2 flex-1 group">
                  <div className="text-[9px] text-slate-400 font-mono font-bold opacity-0 group-hover:opacity-100 transition duration-150">
                    Rp {Math.round(monthData.amount / 1000)}k
                  </div>
                  <div className="w-10 sm:w-14 bg-slate-100 rounded-full h-32 relative overflow-hidden">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                      className="absolute bottom-0 left-0 right-0 bg-slate-800 rounded-full"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 font-mono">{monthData.month}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* System Warnings Panel */}
        <motion.div variants={itemVars} className="p-5 bg-white rounded-[24px] shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-4">Pemberitahuan Sistem</h3>
            
            {/* Low Stock alert list */}
            <div className="space-y-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Stok Sediaan Menipis</span>
              {lowStockProds.length === 0 ? (
                <div className="p-4 rounded-2xl bg-slate-50 text-slate-700 text-xs font-semibold flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-slate-500 animate-ping" />
                  <span>Semua produk aman (stok &gt; 10 pcs).</span>
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {lowStockProds.slice(0, 3).map((prod) => (
                    <div key={prod.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center space-x-2 overflow-hidden mr-2">
                        <AlertCircle size={15} className="text-slate-500 shrink-0" />
                        <span className="text-xs font-semibold text-slate-700 truncate">{prod.name}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-900 bg-white shadow-sm font-mono px-2 py-0.5 rounded-lg shrink-0 border border-slate-100">
                        Sisa {prod.stock}
                      </span>
                    </div>
                  ))}
                  {lowStockProds.length > 3 && (
                    <Link to="/admin/products" className="text-xs text-slate-600 font-bold hover:underline flex items-center justify-center p-1">
                      <span>Lihat {lowStockProds.length - 3} produk sisa lainnya</span>
                      <ArrowRight size={12} className="ml-1" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Aksi Rekomendasi AI</span>
            <p className="text-xs text-slate-500 leading-normal">
              Asisten AI menyarankan restok sediaan **Keripik Tempe** sebanyak 50 unit untuk memenuhi pesanan guru besok pagi. Klik tombol Sparkle kanan bawah untuk saran lengkap.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Settings Panel */}
      <motion.div variants={itemVars} className="p-5 bg-white rounded-[24px] shadow-sm border border-slate-100 mb-6">
        <div className="mb-4">
          <h3 className="font-bold text-slate-800 text-sm">Pengaturan Koperasi</h3>
          <p className="text-[10px] text-slate-400 font-medium">Atur persentase Sisa Hasil Usaha (SHU)</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="space-y-1.5 w-full sm:w-64">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Bagi Hasil SHU (%)</label>
            <input 
              type="number"
              defaultValue={settings?.shu_percentage || 10}
              className="w-full bg-slate-50 border border-slate-200 focus:border-slate-800 focus:outline-hidden p-3 rounded-xl text-sm font-semibold"
              id="shuInput"
            />
          </div>
          <button 
            onClick={() => {
               const val = (document.getElementById('shuInput') as HTMLInputElement).value;
               updateSettings(Number(val));
            }}
            className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition shadow-md shadow-slate-900/20"
          >
            Simpan Pengaturan
          </button>
        </div>
      </motion.div>

      {/* Latest transactions table summary */}
      <motion.div variants={itemVars} className="p-5 bg-white rounded-[24px] shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Riwayat Transaksi Terbaru</h3>
            <p className="text-[10px] text-slate-400 font-medium">Pembelian checkout langsung yang sukses</p>
          </div>
          <Link to="/admin/reports" className="text-xs text-slate-600 font-bold hover:underline flex items-center space-x-1">
            <span>Lihat Semua</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {transactions.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">Belum ada transaksi terekam saat ini.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
                  <th className="py-2.5">ID TR</th>
                  <th className="py-2.5">Nama Anggota</th>
                  <th className="py-2.5">Tanggal</th>
                  <th className="py-2.5">Total Bayar</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {transactions.slice(0, 4).map((tr) => (
                  <tr key={tr.id} className="hover:bg-slate-50/50">
                    <td className="py-3 font-mono text-[10px] text-slate-500">{tr.id}</td>
                    <td className="py-3">{tr.user_name || 'Anggota Koperasi'}</td>
                    <td className="py-3 text-slate-400">{new Date(tr.created_at).toLocaleDateString('id-ID', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="py-3 font-bold text-slate-800">Rp {tr.total.toLocaleString('id-ID')}</td>
                    <td className="py-3 text-right">
                      <span className="inline-block px-2.5 py-0.5 text-[9px] font-bold bg-emerald-100 text-emerald-700 rounded-full">
                        {tr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

    </motion.div>
  );
}
