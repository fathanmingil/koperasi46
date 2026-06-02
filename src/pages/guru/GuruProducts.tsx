import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShoppingBag, ShoppingCart, Plus, Minus, Trash, X, Tag, Star } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function GuruProducts() {
  const {
    products,
    categories,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    checkout,
    showToast
  } = useApp();

  const location = useLocation();
  const [searchVal, setSearchVal] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);

  useEffect(() => {
    if (location.state) {
      if (location.state.searchProduct) {
        setSearchVal(location.state.searchProduct);
      }
      if (location.state.openCart) {
        setShowCartDrawer(true);
      }
    }
  }, [location.state]);

  // Subtotal calculator
  const grandTotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);

  // Filter products matching parameters
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchVal.toLowerCase()) || 
                        p.description.toLowerCase().includes(searchVal.toLowerCase());
    const matchCat = selectedCat ? p.category_id === selectedCat : true;
    return matchSearch && matchCat;
  });

  const handleCheckoutProcess = async () => {
    setIsProcessingCheckout(true);
    const trId = await checkout();
    if (trId) {
      setShowCartDrawer(false);
      showToast(`Transaksi ${trId} sukses disetorkan ke buku Bendahara!`, 'success');
    }
    setIsProcessingCheckout(false);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Belanja Koperasi Sekolah</h2>
          <p className="text-sm font-semibold text-slate-400">Pilih kebutuhan sediaan mengajar harian, atribut, atau cemilan sehat sekolah.</p>
        </div>

        {/* Floating Cart Drawer badge indicator */}
        <button
          onClick={() => setShowCartDrawer(true)}
          className="relative px-5 py-3 bg-slate-600 hover:bg-slate-700 active:scale-95 text-white text-xs font-bold rounded-2xl flex items-center space-x-2 cursor-pointer shadow-md shadow-slate-500/10 transition"
        >
          <ShoppingCart size={15} />
          <span>Kantong Belanja ({cart.length})</span>
          {cart.length > 0 && (
            <span className="bg-rose-500 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full border border-slate-600">
              Rp {grandTotal.toLocaleString('id-ID')}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side Category Filters panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm mb-3.5 flex items-center space-x-2">
              <Tag size={15} className="text-slate-500 font-bold" />
              <span>Kategori Sediaan</span>
            </h3>

            <div className="space-y-1">
              <button
                onClick={() => setSelectedCat(null)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                  selectedCat === null ? 'bg-slate-50 text-slate-700' : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <span>Semua Sediaan</span>
                <span className="font-mono text-[9px] bg-white opacity-60 rounded border px-1">
                  {products.length}
                </span>
              </button>

              {categories.map((c) => {
                const count = products.filter(p => p.category_id === c.id).length;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCat(c.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold truncate transition flex items-center justify-between cursor-pointer ${
                      selectedCat === c.id ? 'bg-slate-50 text-slate-700' : 'hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="font-mono text-[9px] bg-white opacity-60 rounded border px-1">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side Products Matrix */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Search bar tool */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Cari produk koperasi harian..."
              className="w-full text-xs font-semibold bg-white border border-slate-200 focus:outline-hidden focus:border-slate-500 p-3.5 pl-10 rounded-2xl shadow-sm border border-slate-100"
            />
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex flex-col items-center justify-center space-y-2 text-slate-400">
              <ShoppingBag size={28} className="text-slate-350 text-slate-300" />
              <p className="text-xs">Sediaan tidak ditemukan dalam pencarian.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-3xl shadow-sm border border-slate-100 border border-slate-50 flex flex-col justify-between overflow-hidden hover:scale-[1.005] transition duration-155"
                >
                  <div>
                    {/* Visual box cover */}
                    <div className="h-44 bg-slate-50 relative overflow-hidden">
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="object-cover h-full w-full pointer-events-none"
                        referrerPolicy="no-referrer"
                      />
                      <div className={`absolute bottom-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-lg ${
                        p.stock === 0 
                          ? 'bg-rose-500 text-white' 
                          : p.stock <= 10 
                          ? 'bg-amber-450 bg-amber-500 text-white' 
                          : 'bg-white/95 text-slate-700'
                      }`}>
                        {p.stock === 0 ? 'Habis' : `Stok: ${p.stock}`}
                      </div>
                    </div>

                    <div className="p-4 bg-white space-y-2 text-left">
                      <h4 className="font-extrabold text-slate-800 text-xs md:text-sm line-clamp-1 leading-tight">{p.name}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{p.description}</p>
                    </div>
                  </div>

                  {/* Pricing footer and bag controls */}
                  <div className="p-4 pt-0 bg-white">
                    <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                      <div>
                        <p className="text-[8px] text-slate-400 uppercase font-bold tracking-wider leading-none">Harga Anggota</p>
                        <p className="font-black text-slate-800 text-sm md:text-base leading-tight mt-0.5">
                          Rp {p.price.toLocaleString('id-ID')}
                        </p>
                      </div>

                      <button
                        onClick={() => addToCart(p)}
                        disabled={p.stock <= 0}
                        className="px-3.5 py-2 bg-slate-50 text-slate-700 hover:bg-slate-600 hover:text-white disabled:bg-slate-100 disabled:text-slate-400 font-extrabold text-xs rounded-xl cursor-pointer transition active:scale-95"
                      >
                        + Kantong
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* ==========================================
          SHOPPING BAG DRAWER OVERLAY CONTROLS
          ========================================== */}
      <AnimatePresence>
        {showCartDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCartDrawer(false)}
              className="absolute inset-0 bg-slate-900/15 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="relative w-full max-w-sm h-full glass-effect shadow-2xl flex flex-col border-l border-white/40 overflow-hidden text-left"
            >
              {/* Header */}
              <div className="p-5 border-b border-slate-100 bg-white/45 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="bg-slate-600 text-white p-2.5 rounded-xl">
                    <ShoppingCart size={18} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-sm">Kantong Belanja Anda</h3>
                    <p className="text-[10px] text-slate-400 font-medium">{cart.length} macam barang diset</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCartDrawer(false)}
                  className="p-1 text-slate-400 hover:bg-slate-50 rounded cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Items listing core */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-slate-50/50 to-white/20">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-3">
                    <div className="bg-slate-50 text-slate-600 p-4 rounded-full">
                      <ShoppingCart size={28} />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">Kantong Masih Kosong</h4>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-normal">
                        Silakan tambah beberapa produk kebutuhan belanja Anda terlebih dahulu untuk memulai konfirmasi transaksi.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.product.id}
                        className="p-3 bg-white rounded-2xl border border-slate-100 flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3 overflow-hidden mr-2">
                          <img
                            src={item.product.image_url}
                            alt={item.product.name}
                            className="w-10 h-10 rounded-lg object-cover shrink-0 pointer-events-none"
                            referrerPolicy="no-referrer"
                          />
                          <div className="overflow-hidden">
                            <h4 className="font-bold text-xs text-slate-850 truncate leading-tight">{item.product.name}</h4>
                            <p className="text-[10px] font-black text-slate-800 mt-1">Rp 个{item.product.price.toLocaleString('id-ID')}</p>
                          </div>
                        </div>

                        {/* Controls dialers */}
                        <div className="flex flex-col items-end space-y-1.5 shrink-0">
                          <div className="flex items-center space-x-1.5 bg-slate-50 p-1 rounded-lg border border-slate-100">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                              className="text-slate-400 hover:text-slate-700 active:scale-95 transition"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="font-bold font-mono text-[10px] w-4 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                              className="text-slate-400 hover:text-slate-700 active:scale-95 transition"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-[9px] font-bold text-rose-500 hover:underline flex items-center space-x-0.5"
                          >
                            <Trash size={10} />
                            <span>keluarkan</span>
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Subtotal summary and checkout action button */}
              {cart.length > 0 && (
                <div className="p-4 border-t border-slate-100 bg-white/45 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nilai Belanjaan</span>
                    <span className="font-black text-slate-800 text-base font-display">
                      Rp {grandTotal.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <p className="text-[9px] text-slate-405 text-slate-450 text-slate-400 font-medium leading-normal">
                    * Pembayaran menggunakan potong kas bulanan atau transfer debit kuitansi. Dana otomatis akan dicatatkan dalam mutasi masuk oleh Bendahara.
                  </p>

                  <button
                    onClick={handleCheckoutProcess}
                    disabled={isProcessingCheckout}
                    className="w-full py-3.5 bg-slate-600 hover:bg-slate-700 active:scale-[0.99] text-white text-xs font-bold rounded-2xl shadow-md shadow-slate-500/10 cursor-pointer text-center transition disabled:opacity-50"
                  >
                    {isProcessingCheckout ? 'Prorses Verifikasi...' : 'Konfirmasi Beli Sekarang'}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
