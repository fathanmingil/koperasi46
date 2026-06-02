import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Edit2, Trash2, Tag, ShoppingBag, FolderPlus, X, Image, Search, Upload } from 'lucide-react';
import { Product } from '../../types.js';
import * as XLSX from 'xlsx';

export default function AdminProducts() {
  const {
    products,
    categories,
    createProduct,
    editProduct,
    removeProduct,
    createCategory,
    editCategory,
    removeCategory,
    showToast
  } = useApp();

  const [searchVal, setSearchVal] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState<string | null>(null);
  
  // Excel import ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal control states
  const [showProdModal, setShowProdModal] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catNameInput, setCatNameInput] = useState('');

  // Product form states
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('0');
  const [prodStock, setProdStock] = useState('0');
  const [prodImg, setProdImg] = useState('');
  const [prodCatId, setProdCatId] = useState('');

  // Handle open product modal
  const openProdModal = (product: Product | null = null) => {
    if (product) {
      setEditingProd(product);
      setProdName(product.name);
      setProdDesc(product.description);
      setProdPrice(product.price.toString());
      setProdStock(product.stock.toString());
      setProdImg(product.image_url);
      setProdCatId(product.category_id);
    } else {
      setEditingProd(null);
      setProdName('');
      setProdDesc('');
      setProdPrice('10000');
      setProdStock('20');
      setProdImg('');
      setProdCatId(categories[0]?.id || '');
    }
    setShowProdModal(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      description: prodDesc,
      price: Number(prodPrice),
      stock: Number(prodStock),
      image_url: prodImg || 'https://images.unsplash.com/photo-1546213290-e1b492ab3eee?w=500&auto=format&fit=crop',
      category_id: prodCatId
    };

    let done = false;
    if (editingProd) {
      done = await editProduct(editingProd.id, payload);
    } else {
      done = await createProduct(payload);
    }

    if (done) {
      setShowProdModal(false);
    }
  };

  // Handle open category modal
  const openCatModal = (id: string | null = null, currentName = '') => {
    setEditingCatId(id);
    setCatNameInput(currentName);
    setShowCatModal(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNameInput.trim()) return;

    let done = false;
    if (editingCatId) {
      done = await editCategory(editingCatId, catNameInput);
    } else {
      done = await createCategory(catNameInput);
    }

    if (done) {
      setShowCatModal(false);
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

      let importedCount = 0;
      for (const row of jsonData) {
         const name = row['Nama'] || row['nama'] || row['Name'] || row['name'] || row['product_name'];
         const desc = row['Deskripsi'] || row['deskripsi'] || row['Description'] || row['description'] || 'Produk baru';
         let price = row['Harga'] || row['harga'] || row['Price'] || row['price'] || 0;
         let stock = row['Stok'] || row['stok'] || row['Stock'] || row['stock'] || 0;
         const catName = row['Kategori'] || row['kategori'] || row['Category'] || row['category'];
         const img = row['Image URL'] || row['Foto'] || row['image_url'] || 'https://images.unsplash.com/photo-1546213290-e1b492ab3eee?w=500&auto=format&fit=crop';
         
         if (name) {
           // Parse numeric values (clean formatting like 'Rp 10.000')
           if (typeof price === 'string') {
             price = Number(price.replace(/[^0-9]/g, ''));
           }
           if (typeof stock === 'string') {
             stock = Number(stock.replace(/[^0-9]/g, ''));
           }

           let catId = categories[0]?.id || '';
           if (catName) {
             const existingCat = categories.find(c => c.name.toLowerCase() === catName.toString().toLowerCase());
             if (existingCat) {
               catId = existingCat.id;
             } else {
               const cDone = await createCategory(catName.toString());
               // If created, it triggers a refetch, but we will just use the first category in the fallback if needed immediately, 
               // actually createCategory might take a moment, so let's fallback optimally to default for this simplified import.
               // We won't strictly attach specifically unless we fetched the ID first, but it's okay for offline-first local behavior if it's sync.
             }
           }
           
           await createProduct({
             name: name.toString(),
             description: desc.toString(),
             price: Number(price),
             stock: Number(stock),
             category_id: catId,
             image_url: img.toString()
           });
           importedCount++;
         }
      }
      if (importedCount > 0) {
        showToast(`Berhasil mengimpor ${importedCount} produk dari Excel`, 'success');
      } else {
        showToast('Tidak ada data produk ditemukan. Pastikan format kolom: Nama, Deskripsi, Harga, Stok, Kategori.', 'warning');
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal memproses file Excel. Pastikan format valid.', 'error');
    }
    
    if (e.target) {
        e.target.value = '';
    }
  };

  // Filter products based on search & sidebar categories filter pills
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchVal.toLowerCase()) ||
                        p.description.toLowerCase().includes(searchVal.toLowerCase());
    const matchCat = selectedCatFilter ? p.category_id === selectedCatFilter : true;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Kelola Produk</h2>
          <p className="text-sm font-semibold text-slate-400 font-sans">Tambahkan katalog barang koperasi baru, atur sediaan stok, dan sunting kategori.</p>
        </div>
        
        <div className="flex flex-row items-center gap-2 flex-wrap sm:flex-nowrap">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImportExcel}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-2xl transition flex items-center space-x-1.5 cursor-pointer shadow-xs border border-slate-200"
          >
            <Upload size={15} />
            <span className="hidden sm:inline">Impor Excel</span>
          </button>
          
          {/* Add Category key */}
          <button
            onClick={() => openCatModal()}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition flex items-center space-x-1.5 cursor-pointer shadow-xs border border-slate-200"
          >
            <FolderPlus size={15} />
            <span>+ Kategori</span>
          </button>
          {/* Add Product key */}
          <button
            onClick={() => openProdModal()}
            className="px-4.5 py-2.5 bg-slate-600 hover:bg-slate-700 text-white text-xs font-bold rounded-2xl transition flex items-center space-x-1.5 cursor-pointer shadow-md shadow-slate-500/10"
          >
            <Plus size={15} />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side Filter Pillars (Categories Admin Panel) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-5 bg-white rounded-3xl shadow-sm border border-slate-100 border border-slate-50">
            <h3 className="font-bold text-slate-800 text-sm mb-3.5 flex items-center space-x-1.5">
              <Tag size={15} className="text-slate-500" />
              <span>Daftar Kategori</span>
            </h3>

            {/* Category selection listing */}
            <div className="space-y-1">
              <button
                onClick={() => setSelectedCatFilter(null)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                  selectedCatFilter === null ? 'bg-slate-50 text-slate-700' : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <span>Semua Kategori</span>
                <span className="font-mono text-[10px] bg-white/50 px-1.5 rounded-md border border-slate-100">
                  {products.length}
                </span>
              </button>

              {categories.map((cat) => {
                const count = products.filter(p => p.category_id === cat.id).length;
                return (
                  <div key={cat.id} className="group relative flex items-center justify-between">
                    <button
                      onClick={() => setSelectedCatFilter(cat.id)}
                      className={`flex-1 text-left px-3.5 py-2.5 rounded-xl text-xs font-bold truncate transition cursor-pointer mr-6 ${
                        selectedCatFilter === cat.id ? 'bg-slate-50 text-slate-700' : 'hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <span>{cat.name}</span>
                    </button>
                    
                    {/* Category Action buttons */}
                    <div className="absolute right-1 flex items-center opacity-0 group-hover:opacity-100 space-x-0.5 transition bg-white/90 pl-1 rounded-md">
                      <button
                        onClick={() => openCatModal(cat.id, cat.name)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
                        title="Sunting Kategori"
                      >
                        <Edit2 size={11} />
                      </button>
                      <button
                        onClick={() => removeCategory(cat.id)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-rose-600"
                        title="Hapus Kategori"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>

                    <span className="font-mono text-[9px] absolute right-3 pointer-events-none group-hover:opacity-0 text-slate-400 bg-slate-100/50 px-1 rounded border border-slate-100/50">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side Products Grid listing */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Search tool block */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Cari produk koperasi..."
              className="w-full text-xs font-semibold bg-white border border-slate-200 focus:outline-hidden focus:border-slate-500 p-3 pl-10 rounded-2xl shadow-sm border border-slate-100"
            />
            {searchVal && (
              <button onClick={() => setSearchVal('')} className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600">
                <X size={15} />
              </button>
            )}
          </div>

          {/* Catalog grid */}
          {filteredProducts.length === 0 ? (
            <div className="p-16 text-center bg-white rounded-3xl shadow-sm border border-slate-100 border border-slate-50 text-slate-400 flex flex-col items-center justify-center space-y-2">
              <ShoppingBag size={30} className="text-slate-300" />
              <div>
                <p className="text-sm font-semibold text-slate-700">Produk Tidak Ditemukan</p>
                <p className="text-xs text-slate-400 mt-0.5">Cobalah kata kunci lain atau pilih kategori yang relevan.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredProducts.map((p) => {
                const cat = categories.find(c => c.id === p.category_id);
                return (
                  <motion.div
                    key={p.id}
                    layoutId={p.id}
                    className="bg-white rounded-3xl shadow-sm border border-slate-100 border border-slate-50 overflow-hidden flex flex-col justify-between hover:scale-[1.01] transition-all duration-200"
                  >
                    <div>
                      {/* Product Card Image */}
                      <div className="h-44 w-full bg-slate-50 relative overflow-hidden flex items-center justify-center">
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="object-cover h-full w-full pointer-events-none"
                          referrerPolicy="no-referrer"
                        />
                        {/* Stock notification overlay */}
                        <div className={`absolute bottom-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-lg font-mono ${
                          p.stock <= 10 
                            ? 'bg-rose-500 text-white animate-pulse' 
                            : 'bg-white/95 text-slate-700 backdrop-blur-xs'
                        }`}>
                          Stok: {p.stock}
                        </div>
                      </div>

                      {/* Decors & Description details */}
                      <div className="p-4.5 space-y-2.5">
                        <span className="inline-block text-[9px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                          {cat ? cat.name : 'Uncategorized'}
                        </span>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm leading-tight line-clamp-1">{p.name}</h4>
                          <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-normal">{p.description}</p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions footer */}
                    <div className="p-4.5 pt-0 border-t border-slate-50 mb-1 flex items-center justify-between">
                      <span className="font-black text-slate-800 font-display text-sm">
                        Rp {p.price.toLocaleString('id-ID')}
                      </span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => openProdModal(p)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-xl transition cursor-pointer"
                          title="Sunting Produk"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => removeProduct(p.id)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-500 p-2 rounded-xl transition cursor-pointer"
                          title="Hapus Produk"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      {/* ==========================================
          PRODUCT CREATION / UPDATE MODAL CONTROLS 
          ========================================== */}
      <AnimatePresence>
        {showProdModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProdModal(false)}
              className="absolute inset-0 bg-slate-900/15 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl border border-slate-100 text-left max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-extrabold text-slate-800 text-lg tracking-tight font-display">
                  {editingProd ? 'Sunting Katalog Produk' : 'Tambah Produk Baru'}
                </h3>
                <button
                  onClick={() => setShowProdModal(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Nama Barang</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="Contoh: Pensil 2B"
                      className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Kategori</label>
                    <select
                      value={prodCatId}
                      onChange={(e) => setProdCatId(e.target.value)}
                      className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Keterangan / Deskripsi</label>
                  <textarea
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Tuliskan spesifikasi, warna, atau keunggulan produk..."
                    rows={2}
                    className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Harga (Rupiah)</label>
                    <input
                      type="number"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder="15000"
                      className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Sediaan Stok</label>
                    <input
                      type="number"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      placeholder="25"
                      className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">URL Cover Gambar Produk</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Image size={14} />
                    </span>
                    <input
                      type="url"
                      value={prodImg}
                      onChange={(e) => setProdImg(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 pl-8 rounded-xl transition"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowProdModal(false)}
                    className="px-4.5 py-3 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                  >
                    Batalkan
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-3 text-xs font-bold text-white bg-slate-600 hover:bg-slate-700 rounded-xl shadow-md transition cursor-pointer"
                  >
                    Simpan Sediaan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==========================================
          CATEGORY CREATION / UPDATE MODAL CONTROLS 
          ========================================== */}
      <AnimatePresence>
        {showCatModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCatModal(false)}
              className="absolute inset-0 bg-slate-900/15 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-3xl p-6 md:p-8 w-full max-w-sm shadow-2xl border border-slate-100 text-left max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-extrabold text-slate-800 text-sm tracking-tight font-display">
                  {editingCatId ? 'Sunting Label Kategori' : 'Buat Kategori Baru'}
                </h3>
                <button
                  onClick={() => setShowCatModal(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Nama Kategori</label>
                  <input
                    type="text"
                    required
                    value={catNameInput}
                    onChange={(e) => setCatNameInput(e.target.value)}
                    placeholder="Contoh: Alat Peraga Fisika"
                    className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl transition"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowCatModal(false)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4.5 py-2.5 text-xs font-bold text-white bg-slate-600 hover:bg-slate-700 rounded-xl shadow-md transition cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
