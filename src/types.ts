export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'admin' | 'bendahara' | 'guru' | 'ketua';
  created_at?: string;
}

export interface Category {
  id: string;
  name: string;
  created_at?: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  created_at?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  total: number;
  status: 'sukses' | 'pending' | 'batal';
  created_at: string;
  items?: TransactionItem[];
  user_name?: string; // Derived field
}

export interface TransactionItem {
  id: string;
  transaction_id: string;
  product_id: string;
  quantity: number;
  price: number;
  product_name?: string; // Derived field
}

export interface FinanceRecord {
  id: string;
  type: 'masuk' | 'keluar';
  amount: number;
  description: string;
  created_by: string;
  created_at: string;
  creator_name?: string; // Derived field
}

export interface Investment {
  id: string;
  user_id: string;
  amount: number;
  created_at: string;
  user_name?: string; // Derived field
}

export interface AppSettings {
  shu_percentage: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
