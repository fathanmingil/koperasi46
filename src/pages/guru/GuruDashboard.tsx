import { useApp } from '../../context/AppContext.js';
import { motion } from 'motion/react';
import { PiggyBank, Receipt, ShoppingBag, Sparkles, TrendingUp, Calendar, ArrowRight, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function GuruDashboard() {
  const { user, products, investments, transactions, addToCart, settings } = useApp();
  const navigate = useNavigate();

  if (!user) return null;

  // Personal investments total calculation
  const personalInvs = investments
    .filter(i => i.user_id === user.id)
    .reduce((acc, i) => acc + i.amount, 0);

  // Personal transactions log
  const personalTrs = transactions
    .filter(t => t.user_id === user.id && t.status === 'sukses');

  const personalBelanjaTotal = personalTrs.reduce((acc, t) => acc + t.total, 0);

  // Estimasi SHU (Sisa Hasil Usaha Cashback Koperasi x% dari total pengeluaran belanja)
  const shuPercentage = settings?.shu_percentage || 10;
  const estimateShu = personalBelanjaTotal * (shuPercentage / 100);

  // New products grid
  const newProducts = products.slice(-3).reverse();

  // Top recommendation item (first item in stock)
  const promoProduct = products.find(p => p.stock > 10) || products[0];

  return (
    <div className="space-y-6 text-left">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Selamat Datang, Bapak/Ibu</h2>
          <p className="text-sm font-semibold text-slate-400">Panel Anggota Akun Koperasi Konsumen Sekolah RI.</p>
        </div>
        <div className="flex items-center space-x-1.5 text-xs font-semibold bg-white p-2.5 rounded-xl text-slate-500 shadow-sm border border-slate-100">
          <Calendar size={14} className="text-slate-400" />
          <span>Sesi: Guru Anggota</span>
        </div>
      </div>

      {/* Bento personal metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Simpanan */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Dana Simpanan Sukarela</span>
            <h3 className="text-lg font-black text-slate-800 font-display">Rp {personalInvs.toLocaleString('id-ID')}</h3>
            <span className="inline-block scale-90 -ml-1.5 px-2 py-0.5 text-[8px] font-bold bg-slate-105 text-slate-700 bg-slate-55 rounded text-slate-700 bg-slate-50">
              ✓ Bunga SHU Berjalan
            </span>
          </div>
          <div className="p-3.5 bg-slate-50 text-slate-600 rounded-2xl">
            <PiggyBank size={20} />
          </div>
        </div>

        {/* Belanja */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Belanjaan</span>
            <h3 className="text-lg font-black text-slate-800 font-display">Rp {personalBelanjaTotal.toLocaleString('id-ID')}</h3>
            <span className="text-[9px] text-slate-400 font-mono italic block">{personalTrs.length} transaksi diselesaikan</span>
          </div>
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Receipt size={20} />
          </div>
        </div>

        {/* Estimasi SHU */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estimasi SHU Cashback</span>
            <h3 className="text-lg font-black text-slate-800 font-display">Rp {estimateShu.toLocaleString('id-ID')}</h3>
            <span className="inline-block scale-90 -ml-1.5 px-2 py-0.5 text-[8px] font-bold bg-indigo-50 text-indigo-750 text-indigo-700 rounded">
              ✓ Pro-Rata {shuPercentage}% Partisipasi
            </span>
          </div>
          <div className="p-3.5 bg-indigo-50 text-indigo-605 text-indigo-600 rounded-2xl">
            <TrendingUp size={20} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recommendation card */}
        {promoProduct && (
          <div className="lg:col-span-1 p-5 bg-gradient-to-tr from-slate-900 to-indigo-950 text-white rounded-[24px] shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden">
            {/* Glossy filter */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-slate-500/20 rounded-full filter blur-3xl" />
            
            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-[9px] uppercase font-bold tracking-wider bg-white/10 text-white p-1.5 rounded-md flex items-center space-x-1">
                  <Star size={11} className="fill-yellow-400 text-yellow-400" />
                  <span>Rekomendasi AI Hari Ini</span>
                </span>
                <span className="text-xs text-indigo-400 font-bold">Best Seller</span>
              </div>

              <div>
                <h3 className="text-base font-extrabold font-display leading-tight">{promoProduct.name}</h3>
                <p className="text-[11px] text-indigo-200 mt-1 line-clamp-2 leading-relaxed">{promoProduct.description}</p>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[9px] text-indigo-305 text-indigo-300 uppercase font-mono font-bold">Harga Anggota</p>
                  <p className="text-base font-black font-display">Rp {promoProduct.price.toLocaleString('id-ID')}</p>
                </div>
                
                <button
                  onClick={() => {
                    addToCart(promoProduct);
                    navigate('/guru/products', { state: { searchProduct: promoProduct.name, openCart: true } });
                  }}
                  className="px-4.5 py-2.5 bg-white text-indigo-950 font-extrabold text-xs rounded-xl shadow-md cursor-pointer hover:bg-slate-50 transition active:scale-[0.98]"
                >
                  Beli Sekarang
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 mt-5 relative z-10 text-[9px] text-indigo-300 font-semibold flex items-center space-x-1">
              <Sparkles size={11} className="text-yellow-400" />
              <span>Sertitifikat SHU and Poin diskonto terhitung otomatis sesudah checkout.</span>
            </div>
          </div>
        )}

        {/* New Arrivals list column */}
        <div className="lg:col-span-2 p-5 bg-white rounded-[24px] border border-slate-50 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Produk Terbaru Koperasi</h3>
                <p className="text-[10px] text-slate-400 font-medium font-sans">Koleksi ATK, merchandise, and cemilan sediaan gres masuk</p>
              </div>
              <Link to="/guru/products" className="text-xs font-bold text-slate-600 hover:underline flex items-center space-x-0.5">
                <span>Belanja Semua</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {newProducts.map((p) => (
                <div key={p.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100/50 flex flex-col justify-between">
                  <div>
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-full h-24 rounded-xl object-cover pointer-events-none"
                      referrerPolicy="no-referrer"
                    />
                    <h4 className="font-bold text-xs text-slate-800 mt-2 line-clamp-1 leading-tight">{p.name}</h4>
                    <p className="text-[10px] font-black text-slate-800 mt-1">Rp {p.price.toLocaleString('id-ID')}</p>
                  </div>
                  
                  <button
                    onClick={() => addToCart(p)}
                    className="w-full py-1.5 bg-slate-50 hover:bg-slate-600 text-slate-700 hover:text-white font-bold text-[10px] rounded-lg mt-3 transition cursor-pointer text-center"
                  >
                    + Kantong
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
