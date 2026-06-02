import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion, AnimatePresence } from 'motion/react';
import { Landmark, TrendingUp, TrendingDown, Warehouse, PlusCircle, MinusCircle, AlertCircle, Calendar, RefreshCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BendaharaDashboard() {
  const { products, financeRecords, recordFinance } = useApp();

  const [showAddInflowModal, setShowAddInflowModal] = useState(false);
  const [showAddOutflowModal, setShowAddOutflowModal] = useState(false);

  // Form states
  const [amountInput, setAmountInput] = useState('');
  const [descInput, setDescInput] = useState('');

  const formatRupiahInput = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    return 'Rp ' + Number(digits).toLocaleString('id-ID');
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const rawDigits = value.replace(/\D/g, '');
    setAmountInput(rawDigits);
  };

  // Calculate today's dates
  const todayStr = new Date().toISOString().split('T')[0];

  const todayInflow = financeRecords
    .filter(f => f.type === 'masuk' && f.created_at.startsWith(todayStr))
    .reduce((acc, f) => acc + f.amount, 0);

  const todayOutflow = financeRecords
    .filter(f => f.type === 'keluar' && f.created_at.startsWith(todayStr))
    .reduce((acc, f) => acc + f.amount, 0);

  const totalInflow = financeRecords
    .filter(f => f.type === 'masuk')
    .reduce((acc, f) => acc + f.amount, 0);

  const totalOutflow = financeRecords
    .filter(f => f.type === 'keluar')
    .reduce((acc, f) => acc + f.amount, 0);

  const totalStok = products.reduce((acc, p) => acc + p.stock, 0);
  const netCash = totalInflow - totalOutflow;

  // Alerts for low stock
  const lowStockProds = products.filter(p => p.stock <= 10);

  const handleFinanceSubmit = async (e: React.FormEvent, type: 'masuk' | 'keluar') => {
    e.preventDefault();
    if (!amountInput || Number(amountInput) <= 0 || !descInput.trim()) return;

    const done = await recordFinance(type, Number(amountInput), descInput);
    if (done) {
      setAmountInput('');
      setDescInput('');
      setShowAddInflowModal(false);
      setShowAddOutflowModal(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Dashboard Bendahara</h2>
          <p className="text-sm font-semibold text-slate-400">Arus kas masuk-keluar, pembukuan keuangan, dan sediaan pergudangan kualitatif.</p>
        </div>
        <div className="flex items-center space-x-1.5 text-xs font-semibold bg-white p-2.5 rounded-xl text-slate-500 shadow-sm border border-slate-100">
          <Calendar size={14} className="text-slate-400" />
          <span>Sesi: Hari ini ({new Date().toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })})</span>
        </div>
      </div>

      {/* Main Bento Highlights rows */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pemasukan Hari Ini */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Debit Hari Ini</span>
            <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-2xl">
              <TrendingUp size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 leading-none">
              Rp {todayInflow.toLocaleString('id-ID')}
            </h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Tunai masuk terekam hari ini</p>
          </div>
        </div>

        {/* Pengeluaran Hari Ini */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kredit Hari Ini</span>
            <div className="bg-rose-50 text-rose-600 p-2.5 rounded-2xl">
              <TrendingDown size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 leading-none">
              Rp {todayOutflow.toLocaleString('id-ID')}
            </h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Uang keluar diserahkan hari ini</p>
          </div>
        </div>

        {/* Total Stock Sediaan */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Unit Sediaan</span>
            <div className="bg-slate-50 text-slate-600 p-2.5 rounded-2xl">
              <Warehouse size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 leading-none">
              {totalStok} pcs
            </h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Fisik barang di dalam lemari/rak</p>
          </div>
        </div>

        {/* Kas Likuid Neto */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Saldo Kas Likuid</span>
            <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-2xl">
              <Landmark size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-800 leading-none truncate">
              Rp {netCash.toLocaleString('id-ID')}
            </h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">Uang tunai koperasi siap pakai</p>
          </div>
        </div>
      </div>

      {/* Main Content Actions side-by-side split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bookkeeper Speed Dial controls */}
        <div className="p-5 bg-white rounded-[24px] border border-slate-50 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-4">Aksi Cepat Pembukuan</h3>
            <div className="space-y-2">
              <button
                onClick={() => setShowAddInflowModal(true)}
                className="w-full p-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-2xl font-bold text-xs flex items-center justify-between transition cursor-pointer"
              >
                <span className="flex items-center space-x-2">
                  <PlusCircle size={16} />
                  <span>Catat Mutasi Pemasukan Kas</span>
                </span>
                <span className="text-[10px] bg-white text-emerald-700 px-2 py-0.5 rounded-md font-mono">DEBIT (+)</span>
              </button>

              <button
                onClick={() => setShowAddOutflowModal(true)}
                className="w-full p-4 bg-rose-50 hover:bg-rose-100 text-rose-800 rounded-2xl font-bold text-xs flex items-center justify-between transition cursor-pointer"
              >
                <span className="flex items-center space-x-2">
                  <MinusCircle size={16} />
                  <span>Catat Mutasi Pengeluaran Kas</span>
                </span>
                <span className="text-[10px] bg-white text-rose-700 px-2 py-0.5 rounded-md font-mono">KREDIT (-)</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 text-xs text-slate-400 font-medium font-sans">
            Pastikan setiap lembar nota fisik disimpan bermeterai untuk audit semesteran koperasi sekolah oleh Dewan Badan Pengawas.
          </div>
        </div>

        {/* Stock alerts & Logistical alerts */}
        <div className="lg:col-span-2 p-5 bg-white rounded-[24px] border border-slate-50 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Peringatan Manajemen Gudang</h3>
              <p className="text-[10px] text-slate-400 font-medium">Monitoring cepat kapasitas and restok sediaan</p>
            </div>
            
            <Link to="/bendahara/stock" className="text-xs font-bold text-slate-600 hover:underline">
              Semua Sediaan
            </Link>
          </div>

          {lowStockProds.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              Semua sediaan aman terlindung di atas 10 pcs.
            </div>
          ) : (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {lowStockProds.map((prod) => (
                <div key={prod.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center space-x-3 overflow-hidden">
                    <div className="bg-rose-55 pt-1 bg-rose-50 text-rose-600 p-2 rounded-xl shrink-0">
                      <AlertCircle size={16} />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 leading-none">{prod.name}</h4>
                      <p className="text-[9px] text-slate-400 leading-none mt-1">Kategori sediaan ID: {prod.category_id}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-rose-100 text-rose-700 rounded-full font-bold text-xs font-mono">
                      Sisa {prod.stock}
                    </span>
                    <p className="text-[9px] text-slate-400 mt-1 leading-none font-medium">Batas krisis &le; 10</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ==========================================
          CASH INFLOW / DEBIT ENTRY MODAL DIALOG
          ========================================== */}
      <AnimatePresence>
        {showAddInflowModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddInflowModal(false)}
              className="absolute inset-0 bg-slate-900/15 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-3xl p-6 md:p-8 w-full max-w-sm shadow-2xl border border-slate-100 text-left"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-slate-800 text-base tracking-tight font-display">Catat Pemasukan Kas (Debit)</h3>
                <button onClick={() => setShowAddInflowModal(false)} className="p-1 text-slate-400 hover:bg-slate-50 rounded">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={(e) => handleFinanceSubmit(e, 'masuk')} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Jumlah Setoran (Rupiah)</label>
                  <input
                    type="text"
                    required
                    value={amountInput ? formatRupiahInput(amountInput) : ''}
                    onChange={handleAmountChange}
                    placeholder="Contoh: Rp 100.000"
                    className="w-full text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Keterangan / Deskripsi</label>
                  <input
                    type="text"
                    required
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    placeholder="Contoh: Pendapatan Iklan Majalah Koperasi"
                    className="w-full text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 focus:outline-hidden"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-1.5">
                  <button type="button" onClick={() => setShowAddInflowModal(false)} className="px-4 py-2.5 bg-slate-50 text-slate-500 rounded-xl text-xs font-semibold cursor-pointer">Batal</button>
                  <button type="submit" className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer">Rekam Debit</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==========================================
          CASH OUTFLOW / CREDIT ENTRY MODAL DIALOG
          ========================================== */}
      <AnimatePresence>
        {showAddOutflowModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddOutflowModal(false)}
              className="absolute inset-0 bg-slate-900/15 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-3xl p-6 md:p-8 w-full max-w-sm shadow-2xl border border-slate-100 text-left"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-slate-800 text-base tracking-tight font-display">Catat Pengeluaran Kas (Kredit)</h3>
                <button onClick={() => setShowAddOutflowModal(false)} className="p-1 text-slate-400 hover:bg-slate-50 rounded">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={(e) => handleFinanceSubmit(e, 'keluar')} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Jumlah Mutasi (Rupiah)</label>
                  <input
                    type="text"
                    required
                    value={amountInput ? formatRupiahInput(amountInput) : ''}
                    onChange={handleAmountChange}
                    placeholder="Contoh: Rp 50.000"
                    className="w-full text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Keterangan / Sebab Pengeluaran</label>
                  <input
                    type="text"
                    required
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    placeholder="Contoh: Biaya Makan Siang Rapat Anggota"
                    className="w-full text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 focus:outline-hidden"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-1.5">
                  <button type="button" onClick={() => setShowAddOutflowModal(false)} className="px-4 py-2.5 bg-slate-50 text-slate-500 rounded-xl text-xs font-semibold cursor-pointer">Batal</button>
                  <button type="submit" className="px-4.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer">Rekam Kredit</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
