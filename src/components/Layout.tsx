import { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { Navigate, Outlet } from 'react-router-dom';
import Navbar from './Navbar.js';
import Sidebar from './Sidebar.js';
import AIWidget from './AIWidget.js';

export default function Layout() {
  const { user, isInitialized } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // If the context is still loading, show an elegant minimalist spinner
  if (!isInitialized) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin h-8 w-8 border-4 border-black border-t-transparent rounded-full shadow-sm" />
          <p className="text-xs font-semibold text-slate-400 font-sans tracking-wide">Inisialisasi Koperasi...</p>
        </div>
      </div>
    );
  }

  // Route protection - Force redirect back to Login if session context is null
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-slate-55 bg-slate-50 relative">
      {/* Navbar layer */}
      <Navbar onToggleSidebar={() => setSidebarOpen(true)} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto relative">
        {/* Navigation Sidebar Panel */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Core application body */}
        <main id="app-main-content" className="flex-1 p-4 md:p-8 overflow-x-hidden min-h-[calc(100vh-69px)]">
          <Outlet />
        </main>
      </div>

      {/* Embedded interactive floating Sparkle AI helper widget */}
      <AIWidget />
    </div>
  );
}
