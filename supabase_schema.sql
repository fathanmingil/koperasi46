-- Koperasi Sekolah Supabase Schema
-- Copy and paste this entirely into Supabase SQL Editor

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Profiles (Pengguna)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL, 
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'bendahara', 'guru')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Products (Sediaan Barang)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    stock INTEGER DEFAULT 0,
    price NUMERIC NOT NULL,
    category TEXT,
    unit TEXT,
    barcode TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Categories (Kategori Produk)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Transactions (Transaksi Kasir)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id),
    total NUMERIC NOT NULL,
    status TEXT DEFAULT 'success',
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5a. Transaction Items (Support untuk keranjang dinamis)
CREATE TABLE IF NOT EXISTS public.transaction_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id UUID REFERENCES public.transactions(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id),
    quantity INTEGER NOT NULL,
    price NUMERIC NOT NULL
);

-- 6. Finance Records (Mutasi Kas/Keuangan)
CREATE TABLE IF NOT EXISTS public.finance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type TEXT NOT NULL CHECK (type IN ('masuk', 'keluar')),
    amount NUMERIC NOT NULL,
    description TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Investments (Investasi Guru)
CREATE TABLE IF NOT EXISTS public.investments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id),
    amount NUMERIC NOT NULL,
    status TEXT DEFAULT 'aktif',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Loans (Pinjaman Guru)
CREATE TABLE IF NOT EXISTS public.loans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id),
    amount NUMERIC NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =========================================================================
-- SEED DATA 
-- 3 Akun sesuai permintaan: admin, bendahara, guru
-- =========================================================================
INSERT INTO public.profiles (email, password, full_name, role) VALUES 
('admin@gmail.com', '123456', 'Administrator Koperasi', 'admin'),
('bendahara@gmail.com', '123456', 'Ibu Bendahara', 'bendahara'),
('guru@gmail.com', '123456', 'Bapak/Ibu Guru', 'guru')
ON CONFLICT (email) DO NOTHING;

-- Seed sample category
INSERT INTO public.categories (name, type) VALUES 
('Alat Tulis', 'barang'),
('Seragam', 'barang'),
('Makanan & Minuman', 'konsumsi');

-- Seed sample product
INSERT INTO public.products (name, stock, price, category, unit, barcode) VALUES 
('Buku Tulis Sinar Dunia 31 Lembar', 150, 4500, 'Alat Tulis', 'Pcs', '899123456781'),
('Pulpen Standar', 80, 2500, 'Alat Tulis', 'Pcs', '899123456782');
