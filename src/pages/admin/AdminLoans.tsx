import React from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Clock, Banknote, Trash2 } from 'lucide-react';

export default function AdminLoans() {
  const { loans, showToast, refreshAllData, token } = useApp();

  const handleUpdateStatus = async (id: string, status: 'disetujui' | 'ditolak') => {
    try {
      const res = await fetch(`/api/loans/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast(`Pinjaman berhasil ${status}.`, 'success');
        refreshAllData();
      } else {
        showToast('Gagal merubah status pinjaman.', 'error');
      }
    } catch (err) {
      showToast('Terjadi kesalahan jaringan.', 'error');
    }
  };

  const handleDeleteLoan = async (id: string) => {
    // window.confirm may be blocked in preview iframe, so we bypass it
    try {
      const res = await fetch(`/api/loans/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Pengajuan pinjaman berhasil dihapus.', 'success');
        refreshAllData();
      } else {
        showToast('Gagal menghapus pengajuan.', 'error');
      }
    } catch (err) {
      showToast('Terjadi kesalahan.', 'error');
    }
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
    <motion.div variants={containerVars} initial="hidden" animate="show" className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Persetujuan Pinjaman</h2>
          <p className="text-sm font-semibold text-slate-400">Verifikasi ajuan pinjaman dari para anggota (guru/staff).</p>
        </div>
      </div>

      <motion.div variants={itemVars} className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
        {loans.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-400">
            <Banknote size={48} className="mb-4 text-slate-200" />
            <p className="font-semibold">Belum ada pengajuan pinjaman.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {loans.slice().reverse().map(l => (
              <div key={l.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl gap-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-bold text-slate-800">{l.user_name}</h3>
                    {l.status === 'pending' && <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-lg flex items-center gap-1"><Clock size={10} /> Menunggu Verifikasi</span>}
                    {l.status === 'disetujui' && <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-lg flex items-center gap-1"><CheckCircle size={10} /> Disetujui</span>}
                    {l.status === 'ditolak' && <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-bold rounded-lg flex items-center gap-1"><XCircle size={10} /> Ditolak</span>}
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Pengajuan: Rp {l.amount?.toLocaleString('id-ID')}</p>
                  <p className="text-xs text-slate-500 mt-1"><span className="font-semibold">Keperluan:</span> {l.notes}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(l.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                
                {l.status === 'pending' && (
                  <div className="flex space-x-2 shrink-0">
                    <button onClick={() => handleUpdateStatus(l.id, 'disetujui')} className="px-4 py-2 bg-black text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition shadow-sm flex items-center gap-2">
                      <CheckCircle size={14} /> Acc
                    </button>
                    <button onClick={() => handleUpdateStatus(l.id, 'ditolak')} className="px-4 py-2 bg-white text-rose-600 border border-rose-200 text-xs font-bold rounded-xl hover:bg-rose-50 transition shadow-sm flex items-center gap-2">
                      <XCircle size={14} /> Tolak
                    </button>
                  </div>
                )}
                {(l.status === 'ditolak' || l.status === 'pending') && (
                   <button onClick={() => handleDeleteLoan(l.id)} className="p-2 ml-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition shadow-sm self-center md:self-auto shrink-0">
                     <span className="sr-only">Hapus</span>
                     <Trash2 size={16} />
                   </button>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
