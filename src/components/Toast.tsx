import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext.js';

export default function Toast() {
  const { toast } = useApp();

  if (!toast || !toast.message) return null;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full max-w-sm px-4">
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        className="glass-effect shadow-md border border-slate-100 rounded-2xl p-4 flex items-center space-x-3 pointer-events-auto border border-white/40"
      >
        <div>
          {toast.type === 'success' && (
            <CheckCircle2 size={22} className="text-emerald-500" />
          )}
          {toast.type === 'error' && (
            <AlertTriangle size={22} className="text-rose-500" />
          )}
          {toast.type === 'info' && (
            <Info size={22} className="text-slate-500" />
          )}
        </div>
        <div className="flex-1 text-sm font-medium text-slate-800">
          {toast.message}
        </div>
      </motion.div>
    </div>
  );
}
