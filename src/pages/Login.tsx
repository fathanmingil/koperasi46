import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.js';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, ArrowRight, CheckCircle2, ShieldCheck, Loader2, Sparkles, Check, Database } from 'lucide-react';
import SMKN46Logo from '../components/SMKN46Logo.js';

export default function Login() {
  const { user, login, isLoading: contextLoading } = useApp();
  const navigate = useNavigate();
  
  // Login form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [initialBoot, setInitialBoot] = useState(true);
  const [bootText, setBootText] = useState('Menginisialisasi sistem...');
  const [bootProgress, setBootProgress] = useState(15);
  
  // Success Flow states
  const [localSuccess, setLocalSuccess] = useState(false);
  const [successStep, setSuccessStep] = useState(0);

  // Initial boot simulation
  useEffect(() => {
    const textSteps = [
      { text: 'Menghubungkan ke secure gate...', progress: 40 },
      { text: 'Mengunduh data konfigurasi...', progress: 70 },
      { text: 'Sinkronisasi database koperasi...', progress: 95 },
      { text: 'Sistem siap dibuka.', progress: 100 }
    ];

    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < textSteps.length) {
        setBootText(textSteps[currentIdx].text);
        setBootProgress(textSteps[currentIdx].progress);
        currentIdx++;
      }
    }, 350);

    const timer = setTimeout(() => {
      setInitialBoot(false);
      clearInterval(interval);
    }, 1500);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  // Normal session auto-login check: only redirect immediately if we are NOT in localSuccess flow and finished initialBoot
  useEffect(() => {
    if (user && !localSuccess && !initialBoot) {
      navigate('/', { replace: true });
    }
  }, [user, navigate, initialBoot, localSuccess]);

  // Handle successful login transition steps
  useEffect(() => {
    if (localSuccess) {
      const stepTimer = setInterval(() => {
        setSuccessStep(prev => {
          if (prev < 3) return prev + 1;
          return prev;
        });
      }, 550);

      const redirectTimer = setTimeout(() => {
        navigate('/', { replace: true });
      }, 2300);

      return () => {
        clearInterval(stepTimer);
        clearTimeout(redirectTimer);
      };
    }
  }, [localSuccess, navigate]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    // Attempt standard login from Context
    const success = await login(email, password);
    if (success) {
      setLocalSuccess(true);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-slate-950 relative overflow-hidden select-none font-sans">
      
      {/* Background Image with Dark & Faded overlay */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center pointer-events-none opacity-40 filter contrast-[0.9] brightness-[0.6]"
        style={{ backgroundImage: 'url("https://majalahsunday.com/wp-content/uploads/2021/03/u.jpg")' }}
      />
      {/* Subtle vignettes to keep forms readable and spotlight-free */}
      <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/70 via-slate-800/30 to-slate-900/50 mix-blend-multiply pointer-events-none" />

      <AnimatePresence mode="wait">
        
        {/* STEP 1: INITIAL BOOT SPLASH SCREEN */}
        {initialBoot ? (
          <motion.div
            key="initial-boot"
            initial={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center z-10 text-center max-w-sm px-6"
          >
            {/* Pulsing Glowing Logo Container */}
            <div className="relative mb-6">
              <motion.div
                className="absolute inset-0 rounded-full bg-emerald-500/20 scale-110 blur-xl"
                animate={{ scale: [1.1, 1.25, 1.1], opacity: [0.4, 0.6, 0.4] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              />
              <motion.div
                initial={{ transform: 'scale(0.8)', opacity: 0 }}
                animate={{ transform: 'scale(1)', opacity: 1 }}
                transition={{ type: 'spring', damping: 15 }}
                className="relative bg-white p-3.5 rounded-full shadow-lg"
              >
                <SMKN46Logo size={90} className="object-contain" />
              </motion.div>
            </div>

            {/* School Name */}
            <div className="mb-6 text-center">
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-2xl font-black text-slate-100 tracking-tight leading-none"
              >
                Koperasi
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 }}
                className="text-sm font-bold text-slate-300 mt-1 tracking-wide"
              >
                SMKN 46 Jakarta
              </motion.p>
            </div>

            {/* Loading Bar */}
            <div className="w-48 h-1 bg-white/20 rounded-full overflow-hidden mb-3 relative">
              <motion.div 
                className="h-full bg-emerald-400 rounded-full"
                animate={{ width: `${bootProgress}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>

            {/* Status dynamic label */}
            <motion.span
              key={bootText}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-[10px] text-slate-300 font-mono tracking-wider font-semibold uppercase"
            >
              {bootText}
            </motion.span>
          </motion.div>

        ) : localSuccess ? (
          
          /* STEP 2: SPECTACULAR LOGIN SUCCESS SCREEN */
          <motion.div
            key="login-success"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-white rounded-3xl p-8 shadow-[0_15px_40px_rgba(0,0,0,0.06)] border border-slate-100/80 text-center z-10"
          >
            {/* Celebration Sparkle Circle */}
            <div className="relative w-20 h-20 mx-auto mb-6 flex items-center justify-center">
              <motion.div
                className="absolute inset-0 rounded-full bg-emerald-100/60"
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.3, 1.2] }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
              <motion.div
                className="absolute inset-2 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
              >
                <Check className="text-white w-8 h-8 stroke-[3px]" />
              </motion.div>
              <motion.div
                className="absolute -top-1 -right-1 text-amber-400"
                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
              >
                <Sparkles className="w-5 h-5 fill-current" />
              </motion.div>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl font-black text-slate-900 tracking-tight"
            >
              Autentikasi Berhasil!
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-xs text-slate-500 mt-1 mb-8"
            >
              Selamat datang kembali, <span className="font-bold text-slate-800">{user?.full_name || 'Pengguna'}</span>
            </motion.p>

            {/* Stepper Progress Steps with check animation */}
            <div className="max-w-xs mx-auto space-y-3.5 text-left bg-slate-50/80 p-4.5 rounded-2xl border border-slate-100">
              
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500 flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Kredensial Sesi Terverifikasi</span>
                </span>
                {successStep >= 1 ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-emerald-500 font-bold">✓ Ready</motion.span>
                ) : (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500 flex items-center space-x-2">
                  <Database className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Memuat Profil Hak Akses</span>
                </span>
                {successStep >= 2 ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-emerald-500 font-bold">✓ Ready</motion.span>
                ) : (
                  successStep < 1 ? (
                    <span className="text-slate-300">Pending</span>
                  ) : (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                  )
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500 flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Sinkronisasi Dashboard</span>
                </span>
                {successStep >= 3 ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-emerald-500 font-bold">✓ Ready</motion.span>
                ) : (
                  successStep < 2 ? (
                    <span className="text-slate-300">Pending</span>
                  ) : (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                  )
                )}
              </div>

            </div>

            {/* Micro loading status indicator */}
            <div className="mt-8 flex items-center justify-center space-x-2 text-[10px] text-slate-400 font-semibold uppercase tracking-wider font-mono">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Mengalihkan ke Dashboard Utama...</span>
            </div>
          </motion.div>

        ) : (

          /* STEP 3: STANDARD LOGIN FORM (BEAUTIFULLY ANIMATED ENTRANCE) */
          <motion.div
            key="login-form"
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(0,0,0,0.03)] border border-slate-100 z-10"
          >
            {/* Brand Header */}
            <div className="flex flex-col items-center mb-8 text-center pt-1">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15, type: 'spring' }}
                className="mb-4 bg-white p-2.5 rounded-full shadow-xs"
              >
                <SMKN46Logo size={110} className="drop-shadow-sm select-none" />
              </motion.div>
              
              <motion.h2
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl font-extrabold text-slate-900 tracking-tight font-sans mb-1"
              >
                Koperasi Sekolah
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="text-xs text-slate-500 font-medium"
              >
                Masuk untuk mengakses Koperasi SMKN 46 Jakarta
              </motion.p>
            </div>

            {/* Form controls with sequential staggers */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-1 text-left"
              >
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1 font-mono">Email Koperasi</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    value={email}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guru@gmail.com"
                    className="w-full text-xs font-semibold bg-slate-50 hover:bg-slate-100/50 border border-slate-200 focus:bg-white focus:border-slate-800 focus:outline-hidden p-3.5 pl-10 rounded-2xl transition"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="space-y-1 text-left"
              >
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1 font-mono">Kata Sandi</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock size={16} />
                  </span>
                  <input
                    type="password"
                    value={password}
                    required
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs font-semibold bg-slate-50 hover:bg-slate-100/50 border border-slate-200 focus:bg-white focus:border-slate-800 focus:outline-hidden p-3.5 pl-10 rounded-2xl transition"
                  />
                </div>
              </motion.div>

              {/* Login Action Button */}
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                type="submit"
                disabled={contextLoading}
                className="w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.985] text-white text-xs font-bold uppercase tracking-wider py-4 px-6 rounded-2xl cursor-pointer flex items-center justify-center space-x-2 transition disabled:opacity-50 mt-6 shadow-sm shadow-slate-900/10"
              >
                {contextLoading ? (
                  <Loader2 className="animate-spin h-4 w-4 text-white" />
                ) : (
                  <>
                    <span>Masuk Layanan</span>
                    <ArrowRight size={14} className="stroke-[2.5]" />
                  </>
                )}
              </motion.button>

            </form>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
