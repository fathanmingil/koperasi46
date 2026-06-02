import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, DollarSign, ArrowUpRight, ArrowDownRight, Printer, Plus, X, Download } from 'lucide-react';

export default function BendaharaFinance() {
  const { financeRecords, recordFinance, user, showToast, allUsers } = useApp();
  const [filterType, setFilterType] = useState<'semua' | 'masuk' | 'keluar'>('semua');
  const [isPrinting, setIsPrinting] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Quick form states
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState<'masuk' | 'keluar'>('masuk');

  // Math calculators
  const recordsInflow = financeRecords.filter(f => f.type === 'masuk');
  const recordsOutflow = financeRecords.filter(f => f.type === 'keluar');

  const totalInflow = recordsInflow.reduce((acc, f) => acc + f.amount, 0);
  const totalOutflow = recordsOutflow.reduce((acc, f) => acc + f.amount, 0);
  const surplus = totalInflow - totalOutflow;

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !desc.trim() || Number(amount) <= 0) return;
    const ok = await recordFinance(type, Number(amount), desc);
    if (ok) {
      setAmount('');
      setDesc('');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setIsPrinting(true);
      showToast("Menyiapkan dokumen PDF...", "info");

      const jsPDF = (await import('jspdf')).default;
      const autoTable = (await import('jspdf-autotable')).default;

      const doc = new jsPDF({ format: 'a4', orientation: 'portrait' });
      
      // Attempt to load and add logo
      await new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = "https://www.smkn46jaktim.sch.id/storage/setting/logo.png";
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            ctx?.drawImage(img, 0, 0);
            const dataURL = canvas.toDataURL("image/png");
            doc.addImage(dataURL, "PNG", 14, 10, 16, 16);
          } catch (e) {}
          resolve(true);
        };
        img.onerror = () => resolve(true);
        setTimeout(resolve, 2000);
      });

      // Header
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("KOPERASI KONSUMEN SMKN 46 JAKARTA", 105, 15, { align: "center" });
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("BUKU KAS UMUM (BKU) REKAPITULASI", 105, 22, { align: "center" });
      
      doc.setFontSize(8);
      doc.setTextColor(100);
      const printDate = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      doc.text(`Dicetak pada: ${printDate} oleh ${user?.full_name || 'Staff Bendahara'}`, 105, 27, { align: "center" });

      doc.setTextColor(0);
      doc.line(14, 30, 196, 30);

      // Summary
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`Total Debit: Rp ${totalInflow.toLocaleString('id-ID')}`, 14, 40);
      doc.text(`Total Kredit: Rp ${totalOutflow.toLocaleString('id-ID')}`, 14, 46);
      doc.text(`Surplus Modal: Rp ${surplus.toLocaleString('id-ID')}`, 14, 52);

      // Detailed Table
      const tableData = financeRecords.map((fin) => [
        fin.description.split(' (Tr: ')[0],
        new Date(fin.created_at).toLocaleDateString('id-ID'),
        fin.type === 'masuk' ? 'DEBIT (+)' : 'KREDIT (-)',
        `Rp ${fin.amount.toLocaleString('id-ID')}`
      ]);

      autoTable(doc, {
        startY: 60,
        head: [['Keterangan Jurnal', 'Tanggal', 'Status', 'Nilai Jurnal']],
        body: tableData,
        theme: 'striped',
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [30, 41, 59] },
        columnStyles: {
          3: { halign: 'right', fontStyle: 'bold' } // Jumlah column
        }
      });
      
      const finalY = (doc as any).lastAutoTable.finalY || 60;
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      
      const ketua = allUsers?.find(u => u.role === 'ketua');
      const bendahara = allUsers?.find(u => u.role === 'bendahara');
      
      const currentLocAndDate = `Jakarta, ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}`;
      doc.text(currentLocAndDate, 140, finalY + 20);
      
      doc.text("Mengetahui,", 20, finalY + 30);
      doc.text("Ketua Koperasi", 20, finalY + 35);
      doc.setFont("helvetica", "bold");
      doc.text(ketua?.full_name || "........................", 20, finalY + 55);
      
      doc.setFont("helvetica", "normal");
      doc.text("Bendahara", 140, finalY + 35);
      doc.setFont("helvetica", "bold");
      doc.text(bendahara?.full_name || "........................", 140, finalY + 55);
      
      doc.save(`Buku_Kas_Umum_${new Date().toISOString().split('T')[0]}.pdf`);

      showToast("PDF berhasil diunduh.", "success");
      setShowPrintModal(false);
    } catch (e) {
      console.error('Print failed:', e);
      showToast("Gagal membuat PDF.", "error");
    } finally {
      setIsPrinting(false);
    }
  };

  const filteredRecords = financeRecords.filter(f => {
    if (filterType === 'semua') return true;
    return f.type === filterType;
  });

  return (
    <div className="space-y-6 text-left bg-slate-50 p-6 rounded-3xl">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display font-sans">Buku Kas Umum (BKU)</h2>
          <p className="text-sm font-semibold text-slate-400">Pencatatan rincian debit/kredit, verifikasi surplus modal, dan asersi neraca keseimbangan keuangan.</p>
        </div>
        <button
          onClick={() => setShowPrintModal(true)}
          className="px-4 py-2.5 bg-slate-600 hover:bg-slate-700 text-white text-xs font-bold rounded-2xl transition flex items-center space-x-1.5 cursor-pointer shadow-md shadow-slate-500/10 self-start sm:self-center"
        >
          <Printer size={15} />
          <span>Pratinjau PDF</span>
        </button>
      </div>

      {/* Ratios comparisons bars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Left pane: Fast record form card */}
        <div className="md:col-span-1 p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 h-fit space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">Entri Voucher Buku Kas</h3>
          
          <form onSubmit={handleQuickAdd} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Jenis Jurnal</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType('masuk')}
                  className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                    type === 'masuk' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-50 text-slate-500 border-transparent'
                  }`}
                >
                  Pemasukan (+)
                </button>
                <button
                  type="button"
                  onClick={() => setType('keluar')}
                  className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                    type === 'keluar' ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-slate-50 text-slate-500 border-transparent'
                  }`}
                >
                  Pengeluaran (-)
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nilai Jurnal (Rp)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Contoh: 15000"
                className="w-full text-xs font-semibold bg-slate-50 p-3 rounded-xl border border-slate-200 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Keterangan / Kuitansi</label>
              <input
                type="text"
                required
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Contoh: Pembelian kapur pengajar"
                className="w-full text-xs font-semibold bg-slate-50 p-3 rounded-xl border border-slate-200 focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-slate-600 hover:bg-slate-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer flex items-center justify-center space-x-1.5"
            >
              <Plus size={14} />
              <span>Rekam Transaksi</span>
            </button>
          </form>
        </div>

        {/* Right pane: Journal statement logs */}
        <div className="md:col-span-2 p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 space-y-4">
          
          {/* Header tools */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Riwayat Jurnal Keuangan</h3>
              <p className="text-[10px] text-slate-450 text-slate-400 font-medium">Buku pos pengeluaran & debit kas terekam formal</p>
            </div>

            {/* Filter Pills list */}
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setFilterType('semua')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                  filterType === 'semua' ? 'bg-slate-50 text-slate-700 border-slate-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-100'
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setFilterType('masuk')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                  filterType === 'masuk' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-100'
                }`}
              >
                Debit
              </button>
              <button
                onClick={() => setFilterType('keluar')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                  filterType === 'keluar' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-100'
                }`}
              >
                Kredit
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
                  <th className="py-2.5">Keterangan Jurnal</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Nilai Jurnal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-semibold text-slate-655 text-slate-700">
                {filteredRecords.map((fin) => (
                  <tr key={fin.id} className="hover:bg-slate-50/50">
                    <td className="py-3">
                      <p className="font-bold text-slate-800">{fin.description.split(' (Tr: ')[0]}</p>
                      <span className="text-[9px] text-slate-400 font-mono block">
                        Record ID: {fin.id.substring(0, 8)} • Penanggungjawab: {fin.creator_name || 'Staff'}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono block">
                        Tanggal: {new Date(fin.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="py-3 capitalize">
                      <span className={`inline-block px-2 py-0.5 text-[9px] font-bold rounded-md font-mono ${
                        fin.type === 'masuk' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {fin.type === 'masuk' ? 'DEBIT (+)' : 'KREDIT (-)'}
                      </span>
                    </td>
                    <td className={`py-3 text-right font-black ${
                      fin.type === 'masuk' ? 'text-slate-850' : 'text-rose-500'
                    }`}>
                      {fin.type === 'keluar' ? '-' : ''}Rp {fin.amount.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>

      </div>

      {/* Print Preview Modal */}
      <AnimatePresence>
        {showPrintModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[32px] shadow-2xl flex flex-col overflow-hidden border border-slate-100"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-bold text-slate-800 tracking-tight">Pratinjau Buku Kas</h3>
                  <p className="text-xs font-semibold text-slate-500">Laporan Rekapitulasi Keuangan Koperasi</p>
                </div>
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="p-2 bg-white hover:bg-slate-100 text-slate-500 rounded-full transition cursor-pointer shadow-sm border border-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Built PDF Content (to be captured) */}
              <div className="overflow-y-auto p-8 bg-slate-200/50 flex-1">
                <div 
                  ref={reportRef} 
                  className="bg-white p-10 max-w-[210mm] min-h-[297mm] mx-auto shadow-md"
                  style={{ width: '210mm' }}
                >
                  <div className="border-b-2 border-slate-800 pb-5 mb-6 text-center flex flex-col items-center">
                    <img src="https://www.smkn46jaktim.sch.id/storage/setting/logo.png" alt="Logo SMKN 46" className="w-16 h-16 object-contain mb-3" referrerPolicy="no-referrer" />
                    <h1 className="text-2xl font-black">KOPERASI KONSUMEN SMKN 46 JAKARTA</h1>
                    <p className="text-sm font-mono mt-1 font-bold">BUKU KAS UMUM (BKU) REKAPITULASI</p>
                    <p className="text-[10px] text-slate-500 mt-2 font-mono">
                      Dicetak pada: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} oleh {user?.full_name || 'Staff Koperasi'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Total Debit</span>
                      <h3 className="text-sm font-black text-slate-800">Rp {totalInflow.toLocaleString('id-ID')}</h3>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Total Kredit</span>
                      <h3 className="text-sm font-black text-slate-800">Rp {totalOutflow.toLocaleString('id-ID')}</h3>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Surplus Modal</span>
                      <h3 className={`text-sm font-black ${surplus >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>Rp {surplus.toLocaleString('id-ID')}</h3>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-sm font-bold text-slate-800 border-b pb-2 mb-4 border-slate-200">Riwayat Jurnal Transaksi</h3>
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-200">
                          <th className="pb-2 w-1/2">Keterangan Jurnal</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2 text-right">Nilai Jurnal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {financeRecords.slice(0, 20).map((fin) => (
                          <tr key={fin.id}>
                            <td className="py-2.5">
                              <p className="font-semibold text-slate-700">{fin.description.split(' (Tr: ')[0]}</p>
                              <span className="text-[9px] text-slate-400 font-mono">{new Date(fin.created_at).toLocaleDateString('id-ID')}</span>
                            </td>
                            <td className="py-2.5 font-bold uppercase">{fin.type === 'masuk' ? 'DEBIT (+)' : 'KREDIT (-)'}</td>
                            <td className="py-2.5 text-right font-bold text-slate-800">Rp {fin.amount.toLocaleString('id-ID')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {financeRecords.length > 20 && (
                      <p className="text-[9px] text-slate-400 font-mono italic mt-2 text-center">* Menampilkan maksimum 20 riwayat terakhir</p>
                    )}
                  </div>

                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-slate-100 bg-white flex justify-end">
                <button
                  disabled={isPrinting}
                  onClick={handleDownloadPDF}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-2xl transition flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-slate-900/10 disabled:opacity-50 min-w-[200px]"
                >
                  {isPrinting ? (
                    <span className="animate-pulse">Menghasilkan PDF...</span>
                  ) : (
                    <>
                      <Download size={16} />
                      <span>Unduh Buku Kas PDF</span>
                    </>
                  )}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
