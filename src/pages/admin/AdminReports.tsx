import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext.js';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Download, Printer, TrendingUp, TrendingDown, RefreshCcw, DollarSign, X } from 'lucide-react';

export default function AdminReports() {
  const { user, transactions, financeRecords, refreshAllData, showToast, allUsers } = useApp();
  const [isPrinting, setIsPrinting] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  
  const reportRef = useRef<HTMLDivElement>(null);

  // Financial sums
  const totalInflow = financeRecords
    .filter(f => f.type === 'masuk')
    .reduce((acc, f) => acc + f.amount, 0);

  const totalOutflow = financeRecords
    .filter(f => f.type === 'keluar')
    .reduce((acc, f) => acc + f.amount, 0);

  const netBalance = totalInflow - totalOutflow;

  // Clean export simulations
  const handleExportCSV = (type: 'keuangan' | 'transaksi') => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (type === 'keuangan') {
      csvContent += "ID,Tipe,Sifat Transaksi,Tanggal,Nilai Mutasi,Keterangan\n";
      financeRecords.forEach(f => {
        const cleanDesc = f.description.split(' (Tr: ')[0];
        csvContent += `"${f.id}","${f.type.toUpperCase()}","Kas","${f.created_at}","${f.amount}","${cleanDesc.replace(/"/g, '""')}"\n`;
      });
    } else {
      csvContent += "ID Transaksi,Nama Anggota,Tanggal,Total Bayar,Status\n";
      transactions.forEach(t => {
        csvContent += `"${t.id}","${t.user_name || 'Anggota'}","${t.created_at}","${t.total}","${t.status.toUpperCase()}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_${type}_Koperasi_Sekolah_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
      doc.text("LAPORAN MUTASI BULANAN & AUDIT INTEGRAL PENJUALAN", 105, 22, { align: "center" });
      
      doc.setFontSize(8);
      doc.setTextColor(100);
      const printDate = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      doc.text(`Dicetak pada: ${printDate} oleh ${user?.full_name || 'Staff'}`, 105, 27, { align: "center" });

      doc.setTextColor(0);
      doc.line(14, 30, 196, 30);

      // Summary
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`Pemasukan Kas: Rp ${totalInflow.toLocaleString('id-ID')}`, 14, 40);
      doc.text(`Pengeluaran Kas: Rp ${totalOutflow.toLocaleString('id-ID')}`, 14, 46);
      doc.text(`Neraca Bersih: Rp ${netBalance.toLocaleString('id-ID')}`, 14, 52);

      // Detailed Table
      const tableData = financeRecords.map((fin) => [
        fin.description.split(' (Tr: ')[0],
        new Date(fin.created_at).toLocaleDateString('id-ID'),
        fin.type.toUpperCase(),
        `Rp ${fin.amount.toLocaleString('id-ID')}`
      ]);

      autoTable(doc, {
        startY: 60,
        head: [['Keterangan', 'Tanggal', 'Tipe', 'Jumlah']],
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
      
      const ketua = allUsers.find(u => u.role === 'ketua');
      const bendahara = allUsers.find(u => u.role === 'bendahara');
      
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
      
      doc.save(`Laporan_Koperasi_${new Date().toISOString().split('T')[0]}.pdf`);
      
      showToast("PDF berhasil diunduh.", "success");
      setShowPrintModal(false);
    } catch (e: any) {
      console.error('Print failed:', e);
      showToast("Gagal membuat PDF.", "error");
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="space-y-6 text-left bg-slate-50 p-6 rounded-3xl">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight font-display">Laporan & Audit Umum</h2>
          <p className="text-sm font-semibold text-slate-400">Unduh data pembukuan kas, cetak nota, dan ekspor riwayat penjualan koperasi.</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => refreshAllData()}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition cursor-pointer"
            title="Sinkronkan Data"
          >
            <RefreshCcw size={15} />
          </button>
          <button
            onClick={() => setShowPrintModal(true)}
            className="px-4 py-2.5 bg-slate-600 hover:bg-slate-700 text-white text-xs font-bold rounded-2xl transition flex items-center space-x-1.5 cursor-pointer shadow-md shadow-slate-500/10"
          >
            <Printer size={15} />
            <span>Pratinjau PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Header - hidden ordinarily */}
      <div className={`${isPrinting ? 'block' : 'hidden print:block'} border-b-2 border-slate-800 pb-5 mb-6 text-center flex flex-col items-center`}>
        <img src="https://www.smkn46jaktim.sch.id/storage/setting/logo.png" alt="Logo SMKN 46" className="w-16 h-16 object-contain mb-3" referrerPolicy="no-referrer" />
        <h1 className="text-2xl font-black">KOPERASI KONSUMEN SMKN 46 JAKARTA</h1>
        <p className="text-xs font-mono mt-1">LAPORAN MUTASI BULANAN & AUDIT INTEGRAL PENJUALAN</p>
        <p className="text-[10px] text-slate-400 mt-1 font-mono">
          Dicetak pada: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} oleh {user?.full_name || 'Staff Koperasi'} ({user?.role === 'bendahara' ? 'Bendahara' : 'Administrator'})
        </p>
      </div>

      {/* Summary Highlight Bento and action grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Kas Masuk */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pemasukan Kas (Inflow)</span>
            <h3 className="text-lg font-black text-slate-800 font-display">Rp {totalInflow.toLocaleString('id-ID')}</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Kas Keluar */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pengeluaran Kas (Outflow)</span>
            <h3 className="text-lg font-black text-slate-800 font-display">Rp {totalOutflow.toLocaleString('id-ID')}</h3>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
            <TrendingDown size={20} />
          </div>
        </div>

        {/* Neraca Bersih */}
        <div className="p-5 bg-white rounded-3xl border border-slate-50 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Neraca Bersih Koperasi</span>
            <h3 className={`text-lg font-black font-display ${netBalance >= 0 ? 'text-slate-600' : 'text-rose-600'}`}>
              Rp {netBalance.toLocaleString('id-ID')}
            </h3>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-2xl">
            <DollarSign size={20} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Segment 1: Keuangan General Ledger */}
        <div className="p-5 bg-white rounded-[24px] shadow-sm border border-slate-100 border border-slate-50">
          <div className="flex items-center justify-between mb-4 print:hidden">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Pembukuan Buku Kas</h3>
              <p className="text-[10px] text-slate-400 font-medium">Buku catatan debit & kredit koperasi</p>
            </div>
            
            <button
              onClick={() => handleExportCSV('keuangan')}
              className="p-2 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl group transition cursor-pointer flex items-center space-x-1"
            >
              <Download size={13} className="text-slate-500" />
              <span className="text-[10px] font-bold">CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
                  <th className="py-2.5">Keterangan</th>
                  <th className="py-2.5">Tipe</th>
                  <th className="py-2.5 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {financeRecords.map((fin) => (
                  <tr key={fin.id} className="hover:bg-slate-50/50">
                    <td className="py-3">
                      <p className="font-semibold text-slate-700">{fin.description.split(' (Tr: ')[0]}</p>
                      <span className="text-[9px] text-slate-400 font-mono italic">
                        By {fin.creator_name || 'Staff'} • {new Date(fin.created_at).toLocaleDateString('id-ID')}
                      </span>
                    </td>
                    <td className="py-3 capitalize">
                      <span className={`inline-block px-2 py-0.5 text-[9px] font-bold rounded-md uppercase font-mono ${
                        fin.type === 'masuk' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {fin.type}
                      </span>
                    </td>
                    <td className={`py-3 text-right font-bold ${fin.type === 'masuk' ? 'text-slate-800' : 'text-rose-500'}`}>
                      {fin.type === 'keluar' ? '-' : ''}Rp {fin.amount.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Segment 2: Sales Transactions Audit */}
        <div className="p-5 bg-white rounded-[24px] shadow-sm border border-slate-100 border border-slate-50">
          <div className="flex items-center justify-between mb-4 print:hidden">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Audit Penjualan Barang</h3>
              <p className="text-[10px] text-slate-400 font-medium">Laporan transaksi kas langsung guru/anggota</p>
            </div>
            
            <button
              onClick={() => handleExportCSV('transaksi')}
              className="p-2 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl group transition cursor-pointer flex items-center space-x-1"
            >
              <Download size={13} className="text-slate-500" />
              <span className="text-[10px] font-bold">CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
                  <th className="py-2.5">Pembeli</th>
                  <th className="py-2.5">Items / Barang</th>
                  <th className="py-2.5 text-right">Pembayaran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {transactions.map((tr) => (
                  <tr key={tr.id} className="hover:bg-slate-50/50">
                    <td className="py-3">
                      <p className="font-bold text-slate-700">{tr.user_name || 'Anggota'}</p>
                      <span className="text-[9px] text-slate-400 font-mono block">ID: {tr.id}</span>
                      <span className="text-[9px] text-slate-400 font-mono block">{new Date(tr.created_at).toLocaleDateString('id-ID')}</span>
                    </td>
                    <td className="py-3 pr-2">
                      <div className="space-y-1 font-sans">
                        {tr.items?.map((it, idx) => (
                          <div key={idx} className="text-[10px] text-slate-600 leading-tight">
                            • {it.product_name} <span className="font-bold text-[9px] font-mono text-slate-400">({it.quantity}x)</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 text-right font-black text-slate-800">
                      Rp {tr.total.toLocaleString('id-ID')}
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
                  <h3 className="text-xl font-bold text-slate-800 tracking-tight">Pratinjau PDF</h3>
                  <p className="text-xs font-semibold text-slate-500">Laporan Mutasi & Audit Umum</p>
                </div>
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="p-2 bg-white hover:bg-slate-100 text-slate-500 rounded-full transition cursor-pointer shadow-sm border border-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Built PDF Content (to be captured) */}
              <div className="overflow-auto p-4 md:p-8 bg-slate-200/50 flex-1">
                <div 
                  ref={reportRef} 
                  className="bg-white p-6 md:p-10 max-w-[210mm] min-h-[297mm] mx-auto shadow-md"
                  style={{ width: '100%', minWidth: '800px' }}
                >
                  <div className="border-b-2 border-slate-800 pb-5 mb-6 text-center flex flex-col items-center">
                    <img src="https://www.smkn46jaktim.sch.id/storage/setting/logo.png" alt="Logo SMKN 46" className="w-16 h-16 object-contain mb-3" referrerPolicy="no-referrer" />
                    <h1 className="text-2xl font-black">KOPERASI KONSUMEN SMKN 46 JAKARTA</h1>
                    <p className="text-sm font-mono mt-1 font-bold">LAPORAN MUTASI BULANAN & AUDIT INTEGRAL PENJUALAN</p>
                    <p className="text-[10px] text-slate-500 mt-2 font-mono">
                      Dicetak pada: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} oleh {user?.full_name || 'Staff Koperasi'} ({user?.role === 'bendahara' ? 'Bendahara' : 'Administrator'})
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Pemasukan Kas</span>
                      <h3 className="text-sm font-black text-slate-800">Rp {totalInflow.toLocaleString('id-ID')}</h3>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Pengeluaran Kas</span>
                      <h3 className="text-sm font-black text-slate-800">Rp {totalOutflow.toLocaleString('id-ID')}</h3>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Neraca Bersih</span>
                      <h3 className={`text-sm font-black ${netBalance >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>Rp {netBalance.toLocaleString('id-ID')}</h3>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-sm font-bold text-slate-800 border-b pb-2 mb-4 border-slate-200">Rekapitulasi Pembukuan Kas</h3>
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-200">
                          <th className="pb-2 w-1/2">Keterangan</th>
                          <th className="pb-2">Tipe</th>
                          <th className="pb-2 text-right">Jumlah</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {financeRecords.slice(0, 15).map((fin) => (
                          <tr key={fin.id}>
                            <td className="py-2.5">
                              <p className="font-semibold text-slate-700">{fin.description.split(' (Tr: ')[0]}</p>
                              <span className="text-[9px] text-slate-400 font-mono">{new Date(fin.created_at).toLocaleDateString('id-ID')}</span>
                            </td>
                            <td className="py-2.5 font-bold uppercase">{fin.type}</td>
                            <td className="py-2.5 text-right font-bold text-slate-800">Rp {fin.amount.toLocaleString('id-ID')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {financeRecords.length > 15 && (
                      <p className="text-[9px] text-slate-400 font-mono italic mt-2 text-center">* Hanya menampilkan 15 baris terakhir</p>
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
                      <span>Unduh Laporan PDF</span>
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
