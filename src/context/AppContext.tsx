import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Profile,
  Category,
  Product,
  Transaction,
  FinanceRecord,
  Investment,
  CartItem,
  AppSettings
} from '../types.js';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: string;
}

interface AppContextType {
  user: Profile | null;
  token: string | null;
  products: Product[];
  categories: Category[];
  transactions: Transaction[];
  financeRecords: FinanceRecord[];
  investments: Investment[];
  loans: any[];
  settings: AppSettings;
  updateSettings: (shu_percentage: number) => Promise<boolean>;
  cart: CartItem[];
  chatMessages: ChatMessage[];
  isLoading: boolean;
  isInitialized: boolean;
  isSendingChat: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (fullName: string, email: string, password: string, role: 'admin' | 'bendahara' | 'guru') => Promise<boolean>;
  logout: () => void;
  switchProfileDirectly: (role: 'admin' | 'bendahara' | 'guru') => Promise<void>;
  refreshAllData: () => Promise<void>;
  
  // Cart Actions (Guru)
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  checkout: () => Promise<string | null>;

  // Product CRUD
  createProduct: (productData: Omit<Product, 'id'>) => Promise<boolean>;
  editProduct: (id: string, productData: Partial<Product>) => Promise<boolean>;
  removeProduct: (id: string) => Promise<boolean>;

  // Category CRUD
  createCategory: (name: string) => Promise<boolean>;
  editCategory: (id: string, name: string) => Promise<boolean>;
  removeCategory: (id: string) => Promise<boolean>;

  // User Administration
  allUsers: Profile[];
  updateUserRole: (id: string, role: 'admin' | 'bendahara' | 'guru' | 'ketua') => Promise<boolean>;
  createUser: (fullName: string, email: string, password: string, role: 'admin' | 'bendahara' | 'guru' | 'ketua') => Promise<boolean>;
  updateUser: (id: string, fullName: string, email: string, role: 'admin' | 'bendahara' | 'guru' | 'ketua') => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;

  // Finance Actions (Bendahara / All)
  recordFinance: (type: 'masuk' | 'keluar', amount: number, description: string) => Promise<boolean>;

  // Investment Actions (Guru)
  recordInvestment: (amount: number, description?: string) => Promise<boolean>;

  // Loan Actions (Guru)
  recordLoan: (amount: number, notes: string) => Promise<boolean>;

  // AI Chat Actions
  sendChatMessage: (text: string) => Promise<void>;
  clearChat: () => void;

  // Alerts
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  toast: { message: string; type: 'success' | 'error' | 'info' | null } | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('koperasi_token'));
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [settings, setSettings] = useState<AppSettings>({ shu_percentage: 10 });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | null } | null>(null);

  // Show dynamic banner notifications
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // On boot load saved cart and try automatic token restoration
  useEffect(() => {
    // Load local cart
    const savedCart = localStorage.getItem('koperasi_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        localStorage.removeItem('koperasi_cart');
      }
    }

    // Try token recovery
    const verifySession = async () => {
      if (token) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
          } else {
            // Expired token
            setToken(null);
            localStorage.removeItem('koperasi_token');
          }
        } catch (err) {
          console.error('Session restorer failed:', err);
        }
      }
      setIsLoading(false);
      setIsInitialized(true);
    };

    verifySession();
  }, [token]);

  // Save cart to local storage when changed
  useEffect(() => {
    localStorage.setItem('koperasi_cart', JSON.stringify(cart));
  }, [cart]);

  // Load backend database models
  const refreshAllData = async () => {
    try {
      const pRes = await fetch('/api/products');
      const cRes = await fetch('/api/categories');
      const tRes = await fetch('/api/transactions');
      const fRes = await fetch('/api/finance');
      const iRes = await fetch('/api/investments');
      const lRes = await fetch('/api/loans');
      const sRes = await fetch('/api/settings');

      if (pRes.ok) setProducts(await pRes.json());
      if (cRes.ok) setCategories(await cRes.json());
      if (tRes.ok) setTransactions(await tRes.json());
      if (fRes.ok) setFinanceRecords(await fRes.json());
      if (iRes.ok) setInvestments(await iRes.json());
      if (lRes.ok) setLoans(await lRes.json());
      if (sRes.ok) setSettings(await sRes.json());

      // If user is Admin, also list profiles
      if (user?.role === 'admin') {
        const uRes = await fetch('/api/users');
        if (uRes.ok) setAllUsers(await uRes.json());
      }
    } catch (err) {
      console.error('Database polling failed:', err);
    }
  };

  // Poll databases once user logs in
  useEffect(() => {
    if (user) {
      refreshAllData();
    }
  }, [user]);

  // AUTH ACTIONS
  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('koperasi_token', data.token);
        showToast(`Selamat datang kembali, ${data.user.full_name}!`, 'success');
        setIsLoading(false);
        return true;
      } else {
        showToast(data.error || 'Login gagal, periksa email & password.', 'error');
      }
    } catch (err) {
      showToast('Gagal terhubung dengan server pengolah.', 'error');
    }
    setIsLoading(false);
    return false;
  };

  const register = async (fullName: string, email: string, password: string, role: 'admin' | 'bendahara' | 'guru'): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, role })
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('koperasi_token', data.token);
        showToast(`Registrasi sukses! Selamat bergabung, ${fullName}.`, 'success');
        setIsLoading(false);
        return true;
      } else {
        showToast(data.error || 'Registrasi gagal.', 'error');
      }
    } catch (err) {
      showToast('Gagal mendaftar, coba lagi.', 'error');
    }
    setIsLoading(false);
    return false;
  };

  const logout = {
    valueOf: () => {},
    toString: () => 'Logout',
    // Let's implement real function below inside context mapping
  };

  const handleLogout = () => {
    fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    }).finally(() => {
      setToken(null);
      setUser(null);
      setCart([]);
      localStorage.removeItem('koperasi_token');
      localStorage.removeItem('koperasi_cart');
      showToast('Sesi Anda berhasil diakhiri.', 'info');
    });
  };

  // High usability role switcher for instant live review testing
  const switchProfileDirectly = async (role: 'admin' | 'bendahara' | 'guru') => {
    let targetEmail = '';
    let targetPass = '';
    
    if (role === 'admin') {
      targetEmail = 'admin@koperasi.id';
      targetPass = 'admin123';
    } else if (role === 'bendahara') {
      targetEmail = 'bendahara@koperasi.id';
      targetPass = 'bendahara123';
    } else {
      targetEmail = 'guru@koperasi.id';
      targetPass = 'guru123';
    }

    await login(targetEmail, targetPass);
  };

  // CART OPERATIONS (Guru role)
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      showToast('Stok produk habis terjual!', 'error');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          showToast(`Pembelian dibatasi maksimal ${product.stock} sesuai stok sisa.`, 'info');
          return prev;
        }
        showToast(`${product.name} ditambah di keranjang.`, 'success');
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      showToast(`${product.name} dimasukkan keranjang.`, 'success');
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    showToast('Produk dikeluarkan dari keranjang.', 'info');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const targetQty = Math.min(quantity, item.product.stock);
        if (targetQty < quantity) {
          showToast(`Dibatasi sesuai sisa stok produk (${item.product.stock} pcs).`, 'info');
        }
        return { ...item, quantity: targetQty };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Checkout Shopping Cart contents
  const checkout = async (): Promise<string | null> => {
    if (!user) return null;
    const total = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const checkoutPayload = {
      user_id: user.id,
      total,
      items: cart.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }))
    };

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(checkoutPayload)
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Transaksi belanja sukses dikonfirmasi!', 'success');
        setCart([]);
        refreshAllData();
        return data.transaction_id;
      } else {
        showToast(data.error || 'Proses checkout gagal.', 'error');
      }
    } catch (err) {
      showToast('Gagal memproses transaksi kas checkout.', 'error');
    }
    return null;
  };

  // PRODUCT CRUD MANAGERS (Admin & Bendahara)
  const createProduct = async (productData: Omit<Product, 'id'>): Promise<boolean> => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        showToast('Produk koperasi sukses ditambahkan.', 'success');
        refreshAllData();
        return true;
      } else {
        const errData = await res.json();
        showToast(`Gagal: ${errData.error || 'Server error'}`, 'error');
        return false;
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal terhubung ke server.', 'error');
    }
    return false;
  };

  const editProduct = async (id: string, productData: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        showToast('Informasi produk sukses diperbarui.', 'success');
        refreshAllData();
        return true;
      } else {
        const errData = await res.json();
        showToast(`Gagal: ${errData.error || 'Server error'}`, 'error');
        return false;
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal terhubung ke server.', 'error');
    }
    return false;
  };

  const removeProduct = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        showToast('Produk sukses terhapus dari koperasi.', 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal menghapus produk.', 'error');
    return false;
  };

  // CATEGORIES CRUD MANAGERS (Admin)
  const createCategory = async (name: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        showToast('Kategori produk sukses direkam.', 'success');
        refreshAllData();
        return true;
      } else {
        const errData = await res.json();
        showToast(`Gagal: ${errData.error || 'Server error'}`, 'error');
        return false;
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal terhubung ke server.', 'error');
    }
    return false;
  };

  const editCategory = async (id: string, name: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        showToast('Kategori produk sukses disunting.', 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal mengedit kategori.', 'error');
    return false;
  };

  const removeCategory = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        showToast('Kategori sukses dilepaskan.', 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal menghapus kategori.', 'error');
    return false;
  };

  // USER ROLES ADMINISTRATION (Admin)
  const createUser = async (fullName: string, email: string, password: string, role: 'admin' | 'bendahara' | 'guru' | 'ketua'): Promise<boolean> => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fullName, email, password, role })
      });
      
      const data = await res.json();

      if (res.ok) {
        showToast('Berhasil menambahkan anggota', 'success');
        refreshAllData();
        return true;
      } else {
        showToast(data.error || 'Gagal meregistrasi akun.', 'error');
        return false;
      }
    } catch (err) {
      showToast('Gagal terhubung ke server.', 'error');
      return false;
    }
  };

  const updateUserRole = async (id: string, role: 'admin' | 'bendahara' | 'guru' | 'ketua'): Promise<boolean> => {
    try {
      const res = await fetch(`/api/users/${id}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role })
      });
      if (res.ok) {
        showToast('Hak akses user sukses di-assign.', 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal merubah role user.', 'error');
    return false;
  };

  const updateUser = async (id: string, fullName: string, email: string, role: 'admin' | 'bendahara' | 'guru' | 'ketua'): Promise<boolean> => {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fullName, email, role })
      });
      if (res.ok) {
        showToast('Informasi anggota sukses diperbarui.', 'success');
        refreshAllData();
        return true;
      } else {
        const errData = await res.json();
        showToast(`Gagal: ${errData.error || 'Server error'}`, 'error');
        return false;
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal terhubung ke server.', 'error');
      return false;
    }
  };

  const deleteUser = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        showToast('Anggota sukses dihapus dari koperasi.', 'success');
        refreshAllData();
        return true;
      } else {
        const errData = await res.json();
        showToast(`Gagal: ${errData.error || 'Server error'}`, 'error');
        return false;
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal terhubung ke server.', 'error');
      return false;
    }
  };

  const updateSettings = async (shu_percentage: number): Promise<boolean> => {
    try {
      const res = await fetch(`/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ shu_percentage })
      });
      if (res.ok) {
        showToast('Pengaturan SHU berhasil diperbarui!', 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal mengatur SHU.', 'error');
    return false;
  };

  // GENERAL BOOK ENTRY RECORD (Bendahara)
  const recordFinance = async (type: 'masuk' | 'keluar', amount: number, description: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type,
          amount,
          description,
          created_by: user?.id
        })
      });
      if (res.ok) {
        showToast(`Catatan kas ${type} sukses direkam.`, 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal mencatat mutasi keuangan.', 'error');
    return false;
  };

  // INVESTMENTS MANAGEMENTS (Guru)
  const recordInvestment = async (amount: number, description?: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: user?.id,
          amount,
          description
        })
      });
      if (res.ok) {
        showToast('Investasi simpanan sukarela berhasil disetorkan!', 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal menyimpan modal koperasi.', 'error');
    return false;
  };

  // LOAN MANAGEMENTS (Guru)
  const recordLoan = async (amount: number, notes: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: user?.id,
          amount,
          notes
        })
      });
      if (res.ok) {
        showToast('Pinjaman berhasil dicatat & dicairkan dari kas.', 'success');
        refreshAllData();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    showToast('Gagal memproses pinjaman.', 'error');
    return false;
  };

  // AI CHATBOT ORCHESTRATOR with secure Gemini Server api proxy
  const sendChatMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsgId = 'chat-' + Date.now();
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newUserMsg]);
    setIsSendingChat(true);

    try {
      // Map previous chat messages to feed server for conversational memory
      const conversationHistory = chatMessages.slice(-6).map(msg => ({
        content: msg.content,
        sender: msg.sender
      }));
      conversationHistory.push({ content: text, sender: 'user' });

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ messages: conversationHistory })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: 'chat-' + (Date.now() + 1),
          sender: 'ai',
          content: data.response,
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, aiMsg]);
      } else {
        const errData = await res.json();
        throw new Error(errData.error || 'Server error');
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: 'chat-' + (Date.now() + 1),
        sender: 'ai',
        content: `Maaf, saya mengalami kendala teknis saat menyusun respons: ${err.message}. Silakan coba tanyakan kembali sejenak lagi.`,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const clearChat = () => {
    setChatMessages([]);
  };

  return (
    <AppContext.Provider value={{
      user,
      token,
      products,
      categories,
      transactions,
      financeRecords,
      investments,
      loans,
      settings,
      cart,
      chatMessages,
      isLoading,
      isInitialized,
      isSendingChat,
      login,
      register,
      logout: handleLogout,
      switchProfileDirectly,
      refreshAllData,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      checkout,
      createProduct,
      editProduct,
      removeProduct,
      createCategory,
      editCategory,
      removeCategory,
      allUsers,
      updateUserRole,
      createUser,
      updateUser,
      deleteUser,
      updateSettings,
      recordFinance,
      recordInvestment,
      recordLoan,
      sendChatMessage,
      clearChat,
      showToast,
      toast
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
