import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion } from 'motion/react';
import { PiggyBank, Plus, Landmark, TrendingUp, Compass, Calendar, RefreshCw } from 'lucide-react';

export default function GuruInvest() {
  const { user, investments, recordInvestment, refreshAllData, settings } = useApp();
  const [amountInput, setAmountInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) return null;

  // Personal investments calculation and listing
  const personalInvs = investments.filter(i => i.user_id === user.id);
  const totalBalance = personalInvs.reduce((acc, i) => acc + i.amount, 0);

  // Growth projection based on configured co-op annual yield rate
  const shuPercentage = settings?.shu_percentage !== undefined ? settings.shu_percentage : 8.5;
  const annualYieldProjection = totalBalance * (shuPercentage / 100);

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

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amountInput || Number(amountInput) <= 0) return;

    setIsSubmitting(true);
    const success = await recordInvestment(
      Number(amountInput),
      descInput.trim() || 'Simpanan Sukarela Mandiri'
    );
    if (success) {
      setAmountInput('');
      setDescInput('');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Simpanan & Investasi Mulia</h2>
          <p className="text-sm font-semibold text-slate-400 font-sans">Setorkan simpanan sukarela mandiri untuk tambahan modal koperasi dan dapatkan dividen SHU tahunan.</p>
        </div>

        <button
          onClick={() => refreshAllData()}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-650 text-slate-550 text-slate-600 rounded-xl transition cursor-pointer self-start sm:self-auto"
          title="Sinkronkan Dividen"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Stats Bento Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Total Simpanan */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Saldo Tabungan Sukarela</span>
            <h3 className="text-xl font-black text-slate-800 font-display">
              Rp {totalBalance.toLocaleString('id-ID')}
            </h3>
            <p className="text-[9px] text-slate-400 font-mono mt-0.5">Akumulasi setoran Anda</p>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-2xl">
            <PiggyBank size={20} />
          </div>
        </div>

        {/* Est Dividen */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Suku Balik Modal (SHU)</span>
            <h3 className="text-xl font-black text-slate-800 font-display">
              {shuPercentage}% <span className="text-xs text-slate-400 font-normal">/ tahun</span>
            </h3>
            <p className="text-[9px] text-slate-405 text-slate-400 mt-0.5">Sesuai AD/ART Koperasi</p>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Proyeksi Perolehan */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Proyeksi Hasil Bunga</span>
            <h3 className="text-xl font-black text-emerald-600 font-display">
              +Rp {annualYieldProjection.toLocaleString('id-ID')}
            </h3>
            <p className="text-[9px] text-slate-405 text-slate-400 mt-0.5">Dividen tambahan akhir tahun</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Landmark size={20} />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Deposit submission card form */}
        <div className="lg:col-span-1 p-5 bg-white rounded-[24px] border border-slate-50 shadow-sm border border-slate-100 h-fit space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">Setor Modal Simpanan</h3>
          
          <form onSubmit={handleDepositSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Jumlah Setoran (Rupiah)</label>
              <input
                type="text"
                required
                value={amountInput ? formatRupiahInput(amountInput) : ''}
                onChange={handleAmountChange}
                placeholder="Contoh: Rp 250.000"
                className="w-full text-xs font-semibold bg-slate-50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1 font-sans">Catatan Tambahan</label>
              <input
                type="text"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder="Contoh: Tabungan Hari Raya"
                className="w-full text-xs font-semibold bg-slate-50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-slate-600 hover:bg-slate-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50 cursor-pointer flex items-center justify-center space-x-1.5"
            >
              <Plus size={14} />
              <span>{isSubmitting ? 'Mengirim setoran...' : 'Kirim Setoran Modal'}</span>
            </button>
          </form>
        </div>

        {/* Investment statement history list */}
        <div className="lg:col-span-2 p-5 bg-white rounded-[24px] border border-slate-50 shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">Riwayat Setoran Simpanan Sukarela</h3>

          {personalInvs.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs">
              Belum ada riwayat setoran terekam atas nama Anda. Silakan isi form setoran di sebelah kiri.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
                    <th className="py-2.5">Keterangan Setoran</th>
                    <th className="py-2.5">Tanggal</th>
                    <th className="py-2.5 text-right">Nilai Mutasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-semibold text-slate-750 text-slate-700">
                  {personalInvs.slice().reverse().map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/50">
                      <td className="py-3">
                        <p className="font-bold text-slate-800">{inv.description}</p>
                        <span className="text-[9px] text-slate-400 font-mono block">ID Transaksi: {inv.id.substring(0, 12)}...</span>
                      </td>
                      <td className="py-3 text-slate-400 font-mono">
                        {new Date(inv.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="py-3 text-right font-black text-slate-600 bg-slate-50/20 pr-2 rounded-lg">
                        +Rp {inv.amount.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
