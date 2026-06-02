import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Shield, Sparkles, UserCheck, Mail, Calendar, HelpCircle, Plus, X, Edit3, Trash2, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';

export default function AdminUsers() {
  const { allUsers, updateUserRole, createUser, updateUser, deleteUser, user: loggingUser, investments, showToast } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'bendahara' | 'guru'>('guru');

  // Excel import
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit states
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<'admin' | 'bendahara' | 'guru'>('guru');

  // Delete states
  const [userToDelete, setUserToDelete] = useState<{ id: string; name: string } | null>(null);

  const handleRoleChange = async (userId: string, targetRole: 'admin' | 'bendahara' | 'guru') => {
    if (userId === loggingUser?.id) {
      showToast('Maaf, Anda tidak diperkenankan mencopot hak akses akun Admin Anda sendiri demi keamanan.', 'error');
      return;
    }
    await updateUserRole(userId, targetRole);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newEmail || !newPassword) return;
    const success = await createUser(newFullName, newEmail, newPassword, newRole);
    if (success) {
      setShowAddForm(false);
      setNewFullName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('guru');
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    if (userId === loggingUser?.id) {
      showToast('Maaf, Anda tidak bisa menghapus akun Anda sendiri.', 'error');
      return;
    }
    setUserToDelete({ id: userId, name });
  };

  const openEditModal = (user: any) => {
    setEditingUser(user);
    setEditFullName(user.full_name || '');
    setEditEmail(user.email || '');
    setEditRole(user.role || 'guru');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editFullName || !editEmail) return;

    if (editingUser.id === loggingUser?.id && editRole !== 'admin') {
      showToast('Anda tidak dapat mencopot hak akses Admin Anda sendiri saat mengedit.', 'error');
      return;
    }

    const success = await updateUser(editingUser.id, editFullName, editEmail, editRole);
    if (success) {
      setEditingUser(null);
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
         const name = row['Nama'] || row['nama'] || row['Name'] || row['name'] || row['full_name'];
         const email = row['Email'] || row['email'];
         const password = row['Password'] || row['password'] || '123456';
         let role = (row['Role'] || row['role'] || 'guru').toLowerCase();
         if (!['admin', 'bendahara', 'guru'].includes(role)) role = 'guru';

         if (name && email) {
           await createUser(name.toString(), email.toString(), password.toString(), role as any);
           importedCount++;
         }
      }
      if (importedCount > 0) {
        showToast(`Berhasil mengimpor ${importedCount} anggota dari Excel`, 'success');
      } else {
        showToast('Tidak ada data anggota ditemukan. Pastikan format kolom: Nama, Email, Password, Role.', 'warning');
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal memproses file Excel. Pastikan format valid.', 'error');
    }
    
    if (e.target) {
        e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">Daftar Anggota</h2>
          <p className="text-sm text-slate-500 mt-1">Kelola akses dan profil seluruh anggota koperasi.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImportExcel}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition flex items-center space-x-2 cursor-pointer shadow-sm"
          >
            <Upload size={16} />
            <span>Impor Excel</span>
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 text-sm font-semibold text-white bg-black hover:bg-slate-800 rounded-xl transition flex items-center space-x-2 cursor-pointer"
          >
            <Plus size={16} />
            <span>Tambah Anggota</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            className="overflow-hidden"
          >
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 relative mb-6">
              <button 
                onClick={() => setShowAddForm(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition cursor-pointer"
              >
                <X size={16} />
              </button>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Anggota Baru</h3>
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 ml-1 mb-1 block">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      value={newFullName}
                      onChange={e => setNewFullName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-black focus:outline-hidden p-3 rounded-xl text-sm"
                      placeholder="Nama Lengkap"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 ml-1 mb-1 block">Email</label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-black focus:outline-hidden p-3 rounded-xl text-sm"
                      placeholder="email@sekolah.id"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 ml-1 mb-1 block">Password Default</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-black focus:outline-hidden p-3 rounded-xl text-sm"
                      placeholder="Minimal 6 karakter"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 ml-1 mb-1 block">Peran (Role)</label>
                    <select
                      value={newRole}
                      onChange={e => setNewRole(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-black focus:outline-hidden p-3 rounded-xl text-sm cursor-pointer"
                    >
                      <option value="guru">Guru</option>
                      <option value="bendahara">Bendahara</option>
                      <option value="ketua">Ketua Koperasi</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button type="submit" className="px-5 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition cursor-pointer">
                    Simpan Anggota
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {allUsers.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl shadow-sm border border-slate-100 text-slate-400">
          <HelpCircle size={30} className="mx-auto text-slate-300 mb-2" />
          <p className="text-xs">Memuat daftar anggota...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {allUsers.map((profile) => {
            // Find total investments by this profile if they are a guru
            const userInvs = investments
              .filter(i => i.user_id === profile.id)
              .reduce((acc, i) => acc + i.amount, 0);

            return (
              <div 
                key={profile.id}
                className="bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between hover:-translate-y-0.5 transition-transform"
              >
                <div>
                  {/* Card Header Profile */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <div className="h-11 w-11 min-w-[44px] bg-slate-100 text-slate-800 rounded-full flex items-center justify-center font-bold text-base shadow-sm">
                        {profile.full_name?.charAt(0) || 'U'}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="font-semibold text-sm text-slate-900 truncate leading-tight">{profile.full_name}</h4>
                        <p className="text-[10px] text-slate-500 font-sans truncate mt-0.5">{profile.email}</p>
                      </div>
                    </div>
                    
                    {/* Action buttons (only if not self) */}
                    {profile.id !== loggingUser?.id && (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => openEditModal(profile)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                          title="Sunting Profil"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(profile.id, profile.full_name)}
                          className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                          title="Hapus Anggota"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Profile data list */}
                  <div className="py-4 space-y-2 text-xs border-b border-slate-100 mb-4 pb-4">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="flex items-center space-x-1.5 font-medium">
                        <Mail size={13} className="text-slate-400" />
                        <span>Identitas UUID</span>
                      </span>
                      <span className="font-mono text-[9px] text-slate-500">{profile.id.substring(0, 12)}...</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-500">
                      <span className="flex items-center space-x-1.5 font-medium">
                        <Calendar size={13} className="text-slate-400" />
                        <span>Bergabung Sejak</span>
                      </span>
                      <span className="font-semibold text-slate-700">
                        {profile.created_at ? new Date(profile.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Simpanan Awal'}
                      </span>
                    </div>

                    {profile.role === 'guru' && (
                      <div className="flex items-center justify-between text-slate-500">
                        <span className="flex items-center space-x-1.5 font-medium">
                          <Sparkles size={13} className="text-slate-400" />
                          <span>Dana Investasi</span>
                        </span>
                        <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">
                          Rp {userInvs.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Role Switcher Selector Footer */}
                <div className="flex flex-col space-y-1.5 pt-0">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide ml-1">Grup Akses</span>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                      <UserCheck size={13} />
                    </span>
                    <select
                      value={profile.role}
                      onChange={(e) => handleRoleChange(profile.id, e.target.value as any)}
                      className="w-full text-xs font-semibold bg-slate-50 hover:bg-slate-100 border border-slate-200 focus:outline-hidden p-2.5 pl-8 rounded-xl text-slate-800 capitalize transition appearance-none cursor-pointer"
                    >
                      <option value="admin">🔑 Admin</option>
                      <option value="ketua">👑 Ketua Koperasi</option>
                      <option value="bendahara">💼 Bendahara</option>
                      <option value="guru">🏫 Guru Pengajar</option>
                    </select>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Edit User Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl border border-slate-100 text-left max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-extrabold text-slate-800 text-lg tracking-tight font-display">
                  Sunting Profil Anggota
                </h3>
                <button
                  onClick={() => setEditingUser(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer transition"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={editFullName}
                    onChange={e => setEditFullName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-800 focus:outline-hidden p-3 rounded-xl text-sm"
                    placeholder="Nama Lengkap"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Email Koperasi</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={e => setEditEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-800 focus:outline-hidden p-3 rounded-xl text-sm"
                    placeholder="email@sekolah.id"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1 font-sans">Grup Akses (Role)</label>
                  <select
                    value={editRole}
                    onChange={e => setEditRole(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-800 focus:outline-hidden p-3 rounded-xl text-sm cursor-pointer"
                  >
                    <option value="guru">🏫 Guru Pengajar</option>
                    <option value="bendahara">💼 Bendahara</option>
                    <option value="ketua">👑 Ketua Koperasi</option>
                    <option value="admin">🔑 Admin</option>
                  </select>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="px-5 py-3 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-3 text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-xl shadow-md transition cursor-pointer"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete User Confirmation Modal */}
      <AnimatePresence>
        {userToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl border border-slate-100 text-left max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-slate-800 text-lg tracking-tight font-display">
                  Hapus Anggota Koperasi
                </h3>
                <button
                  onClick={() => setUserToDelete(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer transition"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Apakah Anda yakin ingin menghapus anggota <span className="font-bold text-slate-900">{userToDelete.name}</span>? 
                  Tindakan ini akan menghapus data akses mereka secara permanen dari sistem koperasi.
                </p>

                <div className="flex items-center justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setUserToDelete(null)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const id = userToDelete.id;
                      setUserToDelete(null);
                      await deleteUser(id);
                    }}
                    className="px-4 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md transition cursor-pointer"
                  >
                    Ya, Hapus Permanen
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
