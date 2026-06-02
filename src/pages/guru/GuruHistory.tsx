import { useApp } from '../../context/AppContext.js';
import { History, Receipt, Info, Star } from 'lucide-react';

export default function GuruHistory() {
  const { user, transactions } = useApp();

  if (!user) return null;

  // Filter personal transactions
  const personalTrs = transactions
    .filter(t => t.user_id === user.id);

  return (
    <div className="space-y-6 text-left">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Riwayat Belanja Anggota</h2>
        <p className="text-sm font-semibold text-slate-400">Semua riwayat pembelian, status kuitansi, dan detail logistik sediaan yang dibeli.</p>
      </div>

      {personalTrs.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 text-slate-450 text-slate-400 flex flex-col items-center justify-center space-y-2">
          <History size={28} className="text-slate-300" />
          <p className="text-sm font-bold text-slate-700">Belum Ada Transaksi</p>
          <p className="text-xs text-slate-400 max-w-xs leading-normal">
            Selesaikan pembelian pertama Anda di menu "Belanja Koperasi" untuk mencatat detail kuitansi belanjaan Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {personalTrs.slice().reverse().map((tr) => (
            <div
              key={tr.id}
              className="p-5 bg-white rounded-3xl shadow-sm border border-slate-100 border border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:scale-[1.002] transition"
            >
              <div className="space-y-3.5 flex-1">
                {/* Transaction Header bar */}
                <div className="flex items-center space-x-2 border-b border-slate-15 border-slate-50 pb-2.5">
                  <div className="bg-slate-50 text-slate-600 p-2 rounded-xl">
                    <Receipt size={16} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-xs">VOUCHER NOTA KAS</h3>
                    <p className="text-[10px] text-slate-400 font-mono">Invoice ID: {tr.id} • {new Date(tr.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>

                {/* Items listings summary */}
                <div className="space-y-1.5 font-sans">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Rincian Barang</span>
                  {tr.items?.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-xs font-semibold text-slate-655 text-slate-600">
                      <span>• {it.product_name} x {it.quantity}</span>
                      <span>Rp {(it.price * it.quantity).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status information right-aligned */}
              <div className="pt-4 md:pt-0 md:border-l border-slate-50 md:pl-6 text-left md:text-right flex flex-row md:flex-col justify-between md:justify-center items-center md:items-end shrink-0 gap-3">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block leading-none">Total Pembayaran</span>
                  <span className="font-black text-slate-800 text-base md:text-lg block mt-1 font-display">
                    Rp {tr.total.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="mt-1">
                  <span className="inline-block px-3 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-700/90 rounded-full border border-emerald-100">
                    {tr.status.toUpperCase()}
                  </span>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
