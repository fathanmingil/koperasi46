import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion } from 'motion/react';
import { Banknote, AlertCircle, TrendingDown, Clock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function GuruPinjam() {
  const { user, loans, recordLoan } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loanAmount, setLoanAmount] = useState('');
  const [loanNotes, setLoanNotes] = useState('');

  // Filter loans only for this user
  const userLoans = loans.filter(l => l.user_id === user?.id);
  const totalLoanAmount = userLoans.reduce((sum, l) => {
    if (l.status === 'disetujui' || l.status === undefined) {
      return sum + l.amount;
    }
    return sum;
  }, 0);

  const formatRupiahInput = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    return Number(digits).toLocaleString('id-ID');
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const rawDigits = value.replace(/\D/g, '');
    setLoanAmount(rawDigits);
  };

  const handleApplyLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanAmount || Number(loanAmount) <= 0) return;
    
    setIsSubmitting(true);
    const success = await recordLoan(Number(loanAmount), loanNotes || 'Pinjaman Kebutuhan Guru');
    if (success) {
      setLoanAmount('');
      setLoanNotes('');
    }
    setIsSubmitting(false);
  };

  const containerVars = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <motion.div variants={containerVars} initial="hidden" animate="show" className="space-y-6 text-left relative z-10 w-full max-w-7xl mx-auto">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display mb-1">Pinjaman Uang</h2>
          <p className="text-sm font-medium text-slate-500">Ajukan pinjaman kas untuk kebutuhan mendesak</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Apply for Loan */}
        <motion.div variants={itemVars} className="lg:col-span-1 p-6 bg-white rounded-[24px] shadow-sm border border-slate-100 flex flex-col justify-between space-y-6 h-fit">
          <div className="flex items-center space-x-3 text-slate-800">
            <div className="p-2.5 bg-rose-50 text-rose-500 rounded-2xl">
              <Banknote size={20} />
            </div>
            <div>
              <h3 className="font-bold text-sm">Ajukan Pinjaman</h3>
              <p className="text-[10px] text-slate-400 font-medium">Batas proses 1x24 jam</p>
            </div>
          </div>
          
          <form onSubmit={handleApplyLoan} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Jumlah Pinjaman
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-bold text-xs">Rp</span>
                <input 
                  type="text"
                  value={loanAmount ? formatRupiahInput(loanAmount) : ''}
                  onChange={handleAmountChange}
                  placeholder="0"
                  required
                  className="w-full bg-slate-50 border border-slate-100 text-slate-900 font-bold text-sm rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-rose-400 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Keterangan / Keperluan
              </label>
              <textarea 
                value={loanNotes}
                onChange={e => setLoanNotes(e.target.value)}
                placeholder="Misal: Biaya pendidikan anak..."
                required
                rows={3}
                className="w-full bg-slate-50 border border-slate-100 text-slate-700 font-medium text-sm rounded-2xl p-4 focus:outline-none focus:border-rose-400 focus:bg-white transition resize-none"
              />
            </div>

            <button 
              type="submit"
              disabled={isSubmitting || !loanAmount}
              className={`w-full font-bold text-white py-3.5 rounded-2xl hover:opacity-90 active:scale-[0.98] transition shadow-md shadow-rose-200 block ${isSubmitting || !loanAmount ? 'bg-slate-300 opacity-50 shadow-none' : 'bg-rose-500'}`}
            >
              {isSubmitting ? 'Memproses...' : 'Tarik Pinjaman Kas'}
            </button>
          </form>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-500 font-medium flex gap-3 leading-relaxed">
            <AlertCircle size={16} className="text-slate-400 shrink-0 mt-0.5" />
            <p>Pinjaman akan langsung cair setelah disetujui. Potongan kas akan direkam dalam mutasi otomatis.</p>
          </div>
        </motion.div>

        {/* Right Col: Stats & History */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          
          <motion.div variants={itemVars} className="p-6 bg-slate-900 rounded-[24px] shadow-sm flex flex-col justify-between overflow-hidden relative">
            <div className="absolute top-0 right-0 -m-8 opacity-10 rotate-12">
              <Banknote size={150} className="text-white" />
            </div>
            <div className="relative z-10 flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Pinjaman Aktif</span>
              <div className="bg-slate-800 text-slate-300 p-2.5 rounded-2xl border border-slate-700">
                <ShieldCheck size={18} />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                Rp {totalLoanAmount.toLocaleString('id-ID')}
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1">Dicicil otomatis dari potongan bulanan</p>
            </div>
          </motion.div>

          <motion.div variants={itemVars} className="flex-1 p-6 bg-white rounded-[24px] shadow-sm border border-slate-100 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Riwayat Peminjaman</h3>
                <p className="text-[10px] text-slate-400 font-medium">Buku historis pengambilan hutang</p>
              </div>
            </div>

            {userLoans.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-100 rounded-2xl">
                <Clock size={32} className="text-slate-200 mb-3" />
                <h4 className="font-bold text-slate-400 text-sm">Belum Ada Riwayat Pinjaman</h4>
                <p className="text-xs text-slate-400 mt-1">Anda tidak memiliki tagihan pinjaman di koperasi.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {userLoans.slice().reverse().map(l => (
                  <div key={l.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-slate-200 transition">
                    <div className="flex items-center space-x-3 overflow-hidden mr-4">
                      <div className="bg-rose-100 p-2.5 flex items-center justify-center rounded-xl text-rose-500 shrink-0">
                        <TrendingDown size={16} />
                      </div>
                      <div className="truncate">
                        <h4 className="font-bold text-slate-800 text-xs md:text-sm truncate flex items-center gap-2">
                          {l.notes}
                          {l.status === 'pending' && <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[9px] uppercase rounded-md whitespace-nowrap">Menunggu Verifikasi</span>}
                          {l.status === 'disetujui' && <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[9px] uppercase rounded-md whitespace-nowrap">Disetujui</span>}
                          {l.status === 'ditolak' && <span className="px-1.5 py-0.5 bg-rose-100 text-rose-700 text-[9px] uppercase rounded-md whitespace-nowrap">Ditolak</span>}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-bold mt-1">
                          {new Date(l.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-black text-rose-600 font-mono">
                        Rp {l.amount.toLocaleString('id-ID')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

      </div>
    </motion.div>
  );
}
