import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, X, Send, Sparkles, RefreshCw, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext.js';

export default function AIWidget() {
  const { chatMessages, sendChatMessage, isSendingChat, clearChat } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest messages
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isOpen, isSendingChat]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() || isSendingChat) return;
    const msg = inputMsg;
    setInputMsg('');
    await sendChatMessage(msg);
  };

  const handleSuggestion = (prompt: string) => {
    if (isSendingChat) return;
    sendChatMessage(prompt);
  };

  const suggestions = [
    "Bagaimana posisi keuangan kas saat ini?",
    "Barang apa yang kritis harus direstok?",
    "Apa opsi investasi koperasi bagi guru?",
    "Prediksikan stok barang bulan depan"
  ];

  return (
    <>
      {/* Floating Sparkle Action Button */}
      <motion.button
        id="floating-ai-btn"
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-40 bg-white/10 backdrop-blur-2xl border border-white/20 ring-1 ring-white/30 shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-slate-800 rounded-full p-4 flex items-center justify-center cursor-pointer hover:bg-white/20 hover:scale-105 active:scale-95 transition-all duration-300 print:hidden"
      >
        <Sparkles size={24} className="animate-pulse text-indigo-500" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ml-0 font-medium">
          Kop-Pilot
        </span>
      </motion.button>

      {/* Side Slide-out Panel */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-slate-900/15 backdrop-blur-xs"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="relative w-full max-w-md h-full glass-effect shadow-2xl flex flex-col border-l border-white/40 overflow-hidden"
            >
              {/* Header */}
              <div className="p-5 border-b border-slate-200/50 flex items-center justify-between bg-white/45">
                <div className="flex items-center space-x-2.5">
                  <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 text-white p-2.5 rounded-xl">
                    <Bot size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 text-base flex items-center">
                      Kop-Pilot
                      <span className="ml-1.5 bg-slate-100 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                        Gemini 3.5
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Analisis stok, kas & investasi koperasi</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  <button
                    onClick={clearChat}
                    title="Reset Chat"
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
                  >
                    <RefreshCw size={16} />
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Chat Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-slate-50/50 to-white/20">
                {chatMessages.length === 0 ? (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-4">
                    <div className="bg-slate-50 text-slate-600 p-4 rounded-full">
                      <Bot size={34} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-800">Bagaimana saya bisa membantu Anda?</h4>
                      <p className="text-xs text-slate-500 max-w-xs mt-1.5">
                        Saya memantau stok kritis, sisa hasil usaha, mutasi uang kas, dan simpanan guru secara live untuk disajikan kepada Anda.
                      </p>
                    </div>

                    {/* Suggestions list */}
                    <div className="w-full pt-4 space-y-2">
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold text-left px-1">
                        Saran Topik Diskusi:
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {suggestions.map((p, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSuggestion(p)}
                            className="text-left text-xs bg-white hover:bg-slate-50 text-slate-700 border border-slate-100 hover:border-slate-200 p-2.5 rounded-xl transition duration-150 shadow-sm border border-slate-100 cursor-pointer"
                          >
                            💡 {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl p-4.5 text-sm leading-relaxed ${
                            msg.sender === 'user'
                              ? 'bg-slate-600 text-white rounded-tr-xs shadow-md shadow-slate-500/10'
                              : 'bg-white text-slate-800 rounded-tl-xs shadow-sm shadow-slate-100 border border-slate-100'
                          }`}
                        >
                          <div className="prose prose-sm prose-slate font-sans max-w-none">
                            {msg.content.split('\n').map((line, lidx) => {
                              // Fast clean bold translation
                              const formatted = line
                                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                                .replace(/`([^`]+)`/g, '<code class="bg-slate-100 px-1 py-0.5 rounded text-xs text-red-500 font-mono">$1</code>');
                              
                              return (
                                <p
                                  key={lidx}
                                  className="m-0 mb-1"
                                  dangerouslySetInnerHTML={{ __html: formatted }}
                                />
                              );
                            })}
                          </div>
                          <span className={`block text-[10px] mt-1.5 text-left ${
                            msg.sender === 'user' ? 'text-white/70' : 'text-slate-400 font-mono'
                          }`}>
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    {isSendingChat && (
                      <div className="flex justify-start">
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 rounded-tl-xs flex items-center space-x-2">
                          <span className="text-xs text-slate-500 font-medium">Asisten sedang mengetik</span>
                          <span className="flex space-x-1">
                            <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-75" />
                            <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-150" />
                            <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-300" />
                          </span>
                        </div>
                      </div>
                    )}
                    <div ref={bottomRef} />
                  </>
                )}
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-slate-200/50 bg-white/45">
                <form onSubmit={handleSubmit} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    placeholder="Tulis pesan..."
                    disabled={isSendingChat}
                    className="flex-1 text-sm bg-white border border-slate-200 focus:border-slate-500 focus:outline-hidden p-3 rounded-xl disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={!inputMsg.trim() || isSendingChat}
                    className="bg-slate-600 hover:bg-slate-700 text-white p-3 rounded-xl transition cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
