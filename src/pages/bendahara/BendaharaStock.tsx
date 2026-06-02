import { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion } from 'motion/react';
import { Search, PlusCircle, MinusCircle, CheckCircle2, Warehouse, AlertCircle, ShoppingBag } from 'lucide-react';

export default function BendaharaStock() {
  const { products, editProduct } = useApp();
  const [searchVal, setSearchVal] = useState('');
  const [pendingChanges, setPendingChanges] = useState<{ [productId: string]: number }>({});
  const [isSaving, setIsSaving] = useState<string | null>(null);

  const handleStockAdjust = (productId: string, currentStock: number, direction: 'up' | 'down') => {
    // Current adjust state or fallback to current database stock
    const workingAmt = pendingChanges[productId] !== undefined ? pendingChanges[productId] : currentStock;
    const nextAmt = direction === 'up' ? workingAmt + 1 : Math.max(0, workingAmt - 1);
    
    setPendingChanges(prev => ({
      ...prev,
      [productId]: nextAmt
    }));
  };

  const handleManualInput = (productId: string, val: string) => {
    const num = parseInt(val, 10);
    if (!isNaN(num) && num >= 0) {
      setPendingChanges(prev => ({
        ...prev,
        [productId]: num
      }));
    }
  };

  const handleSaveStock = async (productId: string) => {
    const changeAmt = pendingChanges[productId];
    if (changeAmt === undefined) return;

    setIsSaving(productId);
    const success = await editProduct(productId, { stock: changeAmt });
    if (success) {
      // Clear pending state
      setPendingChanges(prev => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
    }
    setIsSaving(null);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchVal.toLowerCase()) || 
    p.description.toLowerCase().includes(searchVal.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display font-sans">Manajemen Stok Barang</h2>
          <p className="text-sm font-semibold text-slate-400">Restok, hitung sediaan gudang, and rilis pemutakhiran sediaan sela.</p>
        </div>
        <div className="flex items-center space-x-1 font-mono text-xs font-semibold bg-white p-2.5 rounded-xl border border-slate-100 text-slate-500 shadow-sm">
          <Warehouse size={13} className="text-slate-400" />
          <span>Total: {products.length} macam</span>
        </div>
      </div>

      {/* Stock warning banners for low sediaan */}
      {products.filter(p => p.stock <= 10).length > 0 && (
        <div className="p-4 rounded-3xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-100/50 flex items-start space-x-3">
          <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span>Ada beberapa sediaan produk yang kritis (di bawah 10 unit sedia)!</span>
            <span className="block font-normal text-amber-700/95 mt-1">
              Segera hubungi supplier atau sesuaikan stok fisik jika sediaan riil di koperasi telah diproduksi ulang.
            </span>
          </div>
        </div>
      )}

      {/* Search block */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
          <Search size={16} />
        </span>
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          placeholder="Cari nama sediaan barang koperasi..."
          className="w-full text-xs font-semibold bg-white border border-slate-200 focus:outline-hidden focus:border-slate-500 p-3.5 pl-10 rounded-2xl shadow-sm border border-slate-100"
        />
      </div>

      {/* Sediaan list spreadsheet style */}
      {filteredProducts.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex flex-col items-center justify-center space-y-2 text-slate-400">
          <ShoppingBag size={28} className="text-slate-350 text-slate-300" />
          <p className="text-xs">Sediaan tidak ditemukan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((p) => {
            const hasPending = pendingChanges[p.id] !== undefined;
            const currentStockVal = hasPending ? pendingChanges[p.id] : p.stock;

            return (
              <div
                key={p.id}
                className={`p-4 bg-white rounded-3xl shadow-sm border border-slate-100 border transition duration-150 flex flex-col justify-between ${
                  p.stock <= 10 ? 'border-amber-100' : 'border-slate-50'
                }`}
              >
                {/* Product details header */}
                <div className="flex items-start space-x-3.5">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-16 h-16 rounded-2xl object-cover shrink-0 pointer-events-none"
                    referrerPolicy="no-referrer"
                  />
                  <div className="overflow-hidden">
                    <h4 className="font-extrabold text-xs text-slate-800 truncate leading-tight">{p.name}</h4>
                    <p className="font-semibold text-[10px] text-slate-400 mt-1">ID: {p.id.substring(0, 8)}</p>
                    <span className={`inline-block mt-1 scale-90 -ml-1 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-md ${
                      p.stock <= 10 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {p.stock <= 10 ? '🚨 Stok Kritis' : '✓ Stok Cukup'}
                    </span>
                  </div>
                </div>

                {/* Tactile audit panel footer */}
                <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleStockAdjust(p.id, p.stock, 'down')}
                      className="text-slate-400 hover:text-slate-700 active:scale-95 transition cursor-pointer"
                      title="Kurangi Stok Sediaan"
                    >
                      <MinusCircle size={22} />
                    </button>
                    <input
                      type="number"
                      value={currentStockVal}
                      onChange={(e) => handleManualInput(p.id, e.target.value)}
                      className="w-12 text-center text-xs font-bold font-mono bg-slate-50 border border-slate-100 rounded-lg p-1"
                    />
                    <button
                      onClick={() => handleStockAdjust(p.id, p.stock, 'up')}
                      className="text-slate-400 hover:text-slate-705 text-slate-400 hover:text-slate-700 active:scale-95 transition cursor-pointer"
                      title="Tambah Stok Sediaan"
                    >
                      <PlusCircle size={22} />
                    </button>
                  </div>

                  <div>
                    {hasPending ? (
                      <button
                        onClick={() => handleSaveStock(p.id)}
                        disabled={isSaving === p.id}
                        className="bg-slate-600 hover:bg-slate-750 text-white font-bold text-[10px] px-3.5 py-2 hover:bg-slate-750 rounded-xl transition cursor-pointer hover:opacity-95"
                      >
                        {isSaving === p.id ? 'Loading...' : 'Simpan'}
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-bold flex items-center space-x-1">
                        <CheckCircle2 size={12} className="text-emerald-500" />
                        <span>Sesuai database</span>
                      </span>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
