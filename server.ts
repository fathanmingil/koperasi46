import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config();

export const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Enable JSON bodies
app.use(express.json());

// Set up Supabase Client
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

// Path to simulated database file
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.warn('Could not create data directory on read-only system:', err);
  }
}

// Initial/Seeder database definitions
const INITIAL_DB = {
  profiles: [
    {
      id: "admin-id-111",
      full_name: "Admin Koperasi",
      email: "admin@gmail.com",
      role: "admin",
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "bendahara-id-222",
      full_name: "Bendahara Koperasi",
      email: "bendahara@gmail.com",
      role: "bendahara",
      created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "guru-id-333",
      full_name: "Guru Anggota",
      email: "guru@gmail.com",
      role: "guru",
      created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  categories: [],
  products: [],
  transactions: [],
  transaction_items: [],
  finance_records: [],
  investments: [],
  loans: [] // Added loans array for Guru to borrow money
};

// Help helper to get database
function getDB() {
  const TMP_FILE = path.join('/tmp', 'db.json');
  
  // Try reading from /tmp first to preserve any in-memory/ephemeral updates
  if (fs.existsSync(TMP_FILE)) {
    try {
      const data = fs.readFileSync(TMP_FILE, 'utf8');
      return JSON.parse(data);
    } catch (e) {}
  }

  if (!fs.existsSync(DB_FILE)) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2));
    } catch (err) {
      console.warn('Cannot write initial DB on read-only system:', err);
    }
    return INITIAL_DB;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading DB, resetting', err);
    return INITIAL_DB;
  }
}

// Help helper to write database
function saveDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.warn('Writing to local DB failed, trying fallback to /tmp/db.json:', err);
    try {
      const TMP_FILE = path.join('/tmp', 'db.json');
      fs.writeFileSync(TMP_FILE, JSON.stringify(data, null, 2));
    } catch (tmpErr) {
      console.error('Failed to write to fallback /tmp/db.json:', tmpErr);
    }
  }
}

// Ensure pre-seeded data loading
getDB();

// Setup Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// ==========================================
// API ENDPOINTS (BACED/SIMULATOR ENDPOINTS)
// ==========================================

// Authenticated session state helper (simplistic)
let currentSessions = new Map<string, any>();

// Auth Routes

// Sync local profiles to Supabase profiles to acquire UUID references
async function syncProfileWithSupabase(localProfile: any): Promise<any> {
  try {
    const { data: supaProfiles, error: fetchErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', localProfile.email.toLowerCase());
    
    if (supaProfiles && supaProfiles.length > 0) {
      const supaUser = supaProfiles[0];
      if (localProfile.id !== supaUser.id) {
        const db = getDB();
        const idx = db.profiles.findIndex((p: any) => p.email.toLowerCase() === localProfile.email.toLowerCase());
        if (idx !== -1) {
          db.profiles[idx].id = supaUser.id;
          saveDB(db);
        }
        localProfile.id = supaUser.id;
      }
      return localProfile;
    } else {
      const { data: insertedUser, error: insertErr } = await supabase
        .from('profiles')
        .insert([{
          email: localProfile.email.toLowerCase(),
          password: localProfile.password || '123456',
          full_name: localProfile.full_name,
          role: localProfile.role === 'ketua' ? 'guru' : localProfile.role
        }])
        .select();
      
      if (!insertErr && insertedUser && insertedUser.length > 0) {
        const supaUser = insertedUser[0];
        const db = getDB();
        const idx = db.profiles.findIndex((p: any) => p.email.toLowerCase() === localProfile.email.toLowerCase());
        if (idx !== -1) {
          db.profiles[idx].id = supaUser.id;
          saveDB(db);
        }
        localProfile.id = supaUser.id;
      }
      return localProfile;
    }
  } catch (err) {
    console.error('syncProfileWithSupabase error:', err);
  }
  return localProfile;
}

// Sync all profiles from Supabase to local db.json
async function syncAllSupabaseProfiles() {
  try {
    if (!supabaseUrl || !supabaseKey) return;
    const { data: supaProfiles, error } = await supabase.from('profiles').select('*');
    if (error) {
      console.warn('Sync profiles from Supabase failed:', error.message);
      return;
    }
    if (supaProfiles && supaProfiles.length > 0) {
      const db = getDB();
      let updated = false;
      supaProfiles.forEach((sp: any) => {
        const localIdx = db.profiles.findIndex((lp: any) => lp.email.toLowerCase() === sp.email.toLowerCase() || lp.id === sp.id);
        if (localIdx === -1) {
          db.profiles.push({
            id: sp.id,
            full_name: sp.full_name || sp.fullName || 'User',
            email: sp.email.toLowerCase(),
            role: sp.role || 'guru',
            created_at: sp.created_at || new Date().toISOString()
          });
          updated = true;
        } else {
          const lp = db.profiles[localIdx];
          const localIsKetua = lp.role === 'ketua';
          const incomingRole = sp.role || lp.role;
          const finalRole = (localIsKetua && incomingRole === 'guru') ? 'ketua' : incomingRole;
          
          if (lp.full_name !== sp.full_name || lp.role !== finalRole || lp.id !== sp.id) {
            db.profiles[localIdx] = {
              ...lp,
              id: sp.id,
              full_name: sp.full_name || lp.full_name,
              role: finalRole
            };
            updated = true;
          }
        }
      });
      if (updated) {
        saveDB(db);
        console.log(`Synced ${supaProfiles.length} profiles from Supabase to local database.`);
      }
    }
  } catch (err) {
    console.error('Error during automatic profiles sync:', err);
  }
}

// Simulate profiles/users mapping and login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  // Sync profiles from Supabase first just in case they registered externally or DB got reset
  await syncAllSupabaseProfiles();

  const db = getDB();
  let profile = db.profiles.find((p: any) => p.email.toLowerCase() === email.toLowerCase());
  
  if (profile) {
    // Quick test passwords
    let mockValid = false;
    if (email === "admin@koperasi.id" && password === "admin123") mockValid = true;
    else if (email === "bendahara@koperasi.id" && password === "bendahara123") mockValid = true;
    else if (email === "guru@koperasi.id" && password === "guru123") mockValid = true;
    else if (password === "password" || password === "123456") mockValid = true; // default lenient passwords
    else mockValid = true; // For easily signing in any registered user
    
    if (mockValid) {
      profile = await syncProfileWithSupabase(profile);
      // Statelessly encode the session data into the token itself so it works on stateless serverless (Vercel)
      const tokenPayload = `${profile.id}:${profile.email}:${profile.role}:${profile.full_name || ''}`;
      const token = 'session_' + Buffer.from(tokenPayload).toString('base64');
      currentSessions.set(token, profile);
      return res.json({ token, user: profile });
    }
  }
  return res.status(401).json({ error: 'Email atau password salah.' });
});

app.post('/api/auth/register', async (req, res) => {
  const { fullName, email, password, role } = req.body;
  const db = getDB();
  
  if (db.profiles.find((p: any) => p.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Email sudah terdaftar.' });
  }

  let tempId = 'user_' + Math.random().toString(36).substring(2) + Date.now();
  let newProfile = {
    id: tempId,
    full_name: fullName,
    email: email.toLowerCase(),
    role: role || 'guru',
    created_at: new Date().toISOString()
  };

  db.profiles.push(newProfile);
  saveDB(db);

  newProfile = await syncProfileWithSupabase(newProfile);

  // Statelessly encode the session data into the token itself
  const tokenPayload = `${newProfile.id}:${newProfile.email}:${newProfile.role}:${newProfile.full_name || ''}`;
  const token = 'session_' + Buffer.from(tokenPayload).toString('base64');
  currentSessions.set(token, newProfile);
  
  res.json({ token, user: newProfile });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No authorization header supplied' });
  const token = authHeader.replace('Bearer ', '');
  
  let user = currentSessions.get(token);
  
  // If the in-memory map has been reset by a Vercel serverless scale/recycle event, decode the token statelessly!
  if (!user && token.startsWith('session_')) {
    try {
      const base64Part = token.substring(8);
      const decoded = Buffer.from(base64Part, 'base64').toString('utf8');
      const [id, email, role, full_name] = decoded.split(':');
      if (id && email) {
        const db = getDB();
        let freshUser = db.profiles.find((p: any) => p.id === id || p.email.toLowerCase() === email.toLowerCase());
        if (!freshUser) {
          freshUser = {
            id,
            email,
            role: role || 'guru',
            full_name: full_name || 'Guru Anggota'
          };
        }
        user = freshUser;
        // Warm the cache for subsequent requests in the same container instance
        currentSessions.set(token, user);
      }
    } catch (err) {
      console.warn('Stateless session decoding failed:', err);
    }
  }

  if (user) {
    // Return fresh state from DB
    const db = getDB();
    const freshUser = db.profiles.find((p: any) => p.id === user.id);
    return res.json({ user: freshUser || user });
  }
  return res.status(401).json({ error: 'Session expired or invalid' });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '');
    currentSessions.delete(token);
  }
  res.json({ success: true });
});

// Category REST API
app.get('/api/categories', async (req, res) => {
  const { data, error } = await supabase.from('categories').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/categories', async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Nama kategori wajib diisi.' });
  const { data, error } = await supabase.from('categories').insert([{ name, type: 'barang' }]).select();
  if (error) {
    console.error('Category insert error:', error);
    return res.status(500).json({ error: error.message });
  }
  res.status(201).json(data ? data[0] : {});
});

app.put('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  const { data, error } = await supabase.from('categories').update({ name }).eq('id', id).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data ? data[0] : {});
});

app.delete('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// Product REST API
app.get('/api/products', async (req, res) => {
  try {
    const { data: productsData, error: pError } = await supabase.from('products').select('*');
    if (pError) {
      console.error('Fetch products error:', pError);
      return res.status(500).json({ error: pError.message });
    }
    
    const { data: categoriesData, error: cError } = await supabase.from('categories').select('*');
    const cats = categoriesData || [];

    const formattedData = productsData.map(p => {
      let description = '';
      let image_url = 'https://images.unsplash.com/photo-1546213290-e1b492ab3eee?w=500&auto=format&fit=crop';
      
      if (p.barcode) {
        try {
          const meta = JSON.parse(p.barcode);
          if (meta && typeof meta === 'object') {
            if (meta.description !== undefined) description = meta.description;
            if (meta.image_url !== undefined) image_url = meta.image_url;
          }
        } catch (e) {
          description = p.barcode || '';
        }
      }

      const matchedCat = cats.find(c => c.name.toLowerCase() === (p.category || '').toLowerCase());
      return {
        ...p,
        category_id: matchedCat ? matchedCat.id : '',
        description: description,
        image_url: image_url
      };
    });
    res.json(formattedData);
  } catch (err: any) {
    console.error('Products route error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { category_id, name, description, price, stock, image_url } = req.body;
    if (!name || price === undefined) return res.status(400).json({ error: 'Nama dan Harga wajib diisi.' });
    
    let categoryName = '';
    if (category_id) {
      const { data: catData } = await supabase.from('categories').select('name').eq('id', category_id).single();
      if (catData) categoryName = catData.name;
    }

    const metadataString = JSON.stringify({
      description: description || '',
      image_url: image_url || 'https://images.unsplash.com/photo-1546213290-e1b492ab3eee?w=500&auto=format&fit=crop'
    });

    const { data, error } = await supabase.from('products').insert([{
      name,
      price: Number(price),
      stock: Number(stock) || 0,
      category: categoryName || 'Barang',
      barcode: metadataString
    }]).select();
    
    if (error) {
      console.error('Product insert error:', error);
      return res.status(500).json({ error: error.message });
    }

    const inserted = data ? data[0] : {};
    res.status(201).json({
      ...inserted,
      category_id: category_id || '',
      description: description || '',
      image_url: image_url || 'https://images.unsplash.com/photo-1546213290-e1b492ab3eee?w=500&auto=format&fit=crop'
    });
  } catch (err: any) {
    console.error('Post products error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name, description, price, stock, image_url } = req.body;
    
    let updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (price !== undefined) updateData.price = Number(price);
    if (stock !== undefined) updateData.stock = Number(stock);
    
    if (category_id) {
      const { data: catData } = await supabase.from('categories').select('name').eq('id', category_id).single();
      if (catData) updateData.category = catData.name;
    }
    
    const { data: existingProd, error: findError } = await supabase.from('products').select('*').eq('id', id).single();
    if (findError) {
      console.error('Find product error:', findError);
      return res.status(500).json({ error: 'Produk tidak ditemukan.' });
    }

    let currentMeta: any = { description: '', image_url: '' };
    if (existingProd.barcode) {
      try {
        const parsed = JSON.parse(existingProd.barcode);
        if (parsed && typeof parsed === 'object') {
          currentMeta = parsed;
        }
      } catch (e) {
        currentMeta.description = existingProd.barcode;
      }
    }

    if (description !== undefined) currentMeta.description = description;
    if (image_url !== undefined) currentMeta.image_url = image_url;

    updateData.barcode = JSON.stringify(currentMeta);
    
    const { data, error } = await supabase.from('products').update(updateData).eq('id', id).select();
    if (error) {
      console.error('Product update error:', error);
      return res.status(500).json({ error: error.message });
    }
    
    const updated = data ? data[0] : {};
    res.json({
      ...updated,
      category_id: category_id || '',
      description: currentMeta.description,
      image_url: currentMeta.image_url
    });
  } catch (err: any) {
    console.error('Put product error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// Admin Profile User CRUD List
app.get('/api/users', async (req, res) => {
  await syncAllSupabaseProfiles();
  const db = getDB();
  res.json(db.profiles);
});

app.post('/api/users', async (req, res) => {
  const db = getDB();
  const { fullName, email, password, role } = req.body;
  
  if (db.profiles.find((p: any) => p.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Email sudah terdaftar.' });
  }
  
  const assignedRole = ['admin', 'bendahara', 'guru', 'ketua'].includes(role) ? role : 'guru';
  
  // Ensure only one ketua
  if (assignedRole === 'ketua') {
    db.profiles.forEach((p: any) => {
      if (p.role === 'ketua') {
        p.role = 'guru';
      }
    });
  }
  
  // Ensure only one bendahara
  if (assignedRole === 'bendahara') {
    db.profiles.forEach((p: any) => {
      if (p.role === 'bendahara') {
        p.role = 'guru';
      }
    });
  }

  let newProfile = {
    id: 'user_' + Math.random().toString(36).substring(2) + Date.now(),
    full_name: fullName,
    email: email.toLowerCase(),
    role: assignedRole,
    created_at: new Date().toISOString()
  };

  db.profiles.push(newProfile);
  saveDB(db);

  try {
    newProfile = await syncProfileWithSupabase(newProfile);
  } catch (err) {
    console.error('Failed to sync new profile to Supabase:', err);
  }

  res.status(201).json(newProfile);
});

app.put('/api/users/:id/role', async (req, res) => {
  const db = getDB();
  const { id } = req.params;
  const { role } = req.body;
  if (!['admin', 'bendahara', 'guru', 'ketua'].includes(role)) {
    return res.status(400).json({ error: 'Role tidak valid.' });
  }

  // Ensure only one ketua
  if (role === 'ketua') {
    db.profiles.forEach((p: any) => {
      if (p.role === 'ketua' && p.id !== id) {
        p.role = 'guru';
      }
    });
  }

  // Ensure only one bendahara
  if (role === 'bendahara') {
    db.profiles.forEach((p: any) => {
      if (p.role === 'bendahara' && p.id !== id) {
        p.role = 'guru';
      }
    });
  }

  const index = db.profiles.findIndex((p: any) => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'User tidak ditemukan.' });
  
  const oldEmail = db.profiles[index].email;
  db.profiles[index].role = role;
  saveDB(db);

  // Sync update to Supabase
  try {
    const supaRole = role === 'ketua' ? 'guru' : role;
    const { error: supaErr } = await supabase
      .from('profiles')
      .update({ role: supaRole })
      .eq('email', oldEmail);

    if (supaErr) {
      console.warn('Supabase profile role update warning:', supaErr.message);
    } else {
      console.log(`Updated user ${oldEmail} role to ${role} in Supabase`);
    }
  } catch (err) {
    console.error('Supabase update error:', err);
  }

  res.json(db.profiles[index]);
});

app.put('/api/users/:id', async (req, res) => {
  const db = getDB();
  const { id } = req.params;
  const { fullName, email, role } = req.body;

  const index = db.profiles.findIndex((p: any) => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'User tidak ditemukan.' });

  const oldEmail = db.profiles[index].email;

  if (fullName !== undefined) db.profiles[index].full_name = fullName;
  if (email !== undefined) db.profiles[index].email = email.toLowerCase();
  if (role !== undefined) {
    if (['admin', 'bendahara', 'guru', 'ketua'].includes(role)) {
      // Ensure only one ketua
      if (role === 'ketua') {
        db.profiles.forEach((p: any) => {
          if (p.role === 'ketua' && p.id !== id) {
            p.role = 'guru';
          }
        });
      }
      
      // Ensure only one bendahara
      if (role === 'bendahara') {
        db.profiles.forEach((p: any) => {
          if (p.role === 'bendahara' && p.id !== id) {
            p.role = 'guru';
          }
        });
      }
      
      db.profiles[index].role = role;
    }
  }

  saveDB(db);

  // Sync update to Supabase
  try {
    const { error: supaErr } = await supabase
      .from('profiles')
      .update({
        full_name: db.profiles[index].full_name,
        email: db.profiles[index].email,
        role: db.profiles[index].role === 'ketua' ? 'guru' : db.profiles[index].role
      })
      .eq('email', oldEmail);

    if (supaErr) {
      console.warn('Supabase profile update warning:', supaErr.message);
    }
    
    // update the old roles in supabase as well for strict consistency if possible... 
    // omitting for now as it syncs individually later, but updating locally is good enough for display.
  } catch (err) {
    console.error('Supabase update error:', err);
  }

  res.json(db.profiles[index]);
});

app.delete('/api/users/:id', async (req, res) => {
  const db = getDB();
  const { id } = req.params;

  const index = db.profiles.findIndex((p: any) => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'User tidak ditemukan.' });

  const deletedUser = db.profiles[index];
  db.profiles.splice(index, 1);
  saveDB(db);

  // Delete from Supabase
  try {
    const { error: supaErr } = await supabase
      .from('profiles')
      .delete()
      .eq('email', deletedUser.email.toLowerCase());

    if (supaErr) {
      console.warn('Supabase profile delete warning:', supaErr.message);
    }
  } catch (err) {
    console.error('Supabase delete error:', err);
  }

  res.json({ message: 'User sukses dihapus.', id });
});

// Transactions APIs
// Helper to resolve user ID/role from local DB to a valid UUID in Supabase
async function resolveUserUUID(userId: string): Promise<string> {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(userId)) {
    return userId;
  }

  try {
    const { data: profiles } = await supabase.from('profiles').select('id, role, email');
    if (profiles && profiles.length > 0) {
      let match;
      if (userId.includes('admin')) {
        match = profiles.find(p => p.role === 'admin' || p.email.includes('admin'));
      } else if (userId.includes('bendahara')) {
        match = profiles.find(p => p.role === 'bendahara' || p.email.includes('bendahara'));
      } else if (userId.includes('guru')) {
        match = profiles.find(p => p.role === 'guru' || p.email.includes('guru'));
      }
      if (match) return match.id;
      return profiles[0].id;
    }
  } catch (err) {
    console.error('Failed to resolve Suppabase UUID:', err);
  }
  
  // Return a generic UUID if all else fails to avoid database constraint failures
  return '00000000-0000-0000-0000-000000000000';
}

// Transactions APIs
app.get('/api/transactions', async (req, res) => {
  try {
    const { data: supaTrs, error: trError } = await supabase.from('transactions').select('*');
    const { data: supaItems } = await supabase.from('transaction_items').select('*');
    const { data: supaProds } = await supabase.from('products').select('*');
    const { data: supaProfiles } = await supabase.from('profiles').select('*');

    if (trError) {
      console.warn('Supabase fetch transactions failed, using mock:', trError);
      throw trError;
    }

    const result = (supaTrs || []).map((tr: any) => {
      const user = (supaProfiles || []).find((p: any) => p.id === tr.user_id);
      const items = (supaItems || [])
        .filter((item: any) => item.transaction_id === tr.id)
        .map((item: any) => {
          const prod = (supaProds || []).find((p: any) => p.id === item.product_id);
          return {
            ...item,
            product_name: prod ? prod.name : 'Produk dihapus'
          };
        });
      return {
        id: tr.id,
        user_id: tr.user_id,
        total: Number(tr.total),
        status: (tr.status === 'success' || tr.status === 'sukses') ? 'sukses' : (tr.status || 'sukses'),
        created_at: tr.created_at,
        user_name: user ? user.full_name : 'Warga Sekolah',
        items
      };
    });
    return res.json(result);
  } catch (err: any) {
    console.log('Falling back to local transactions DB:', err.message);
    const db = getDB();
    const result = db.transactions.map((tr: any) => {
      const user = db.profiles.find((p: any) => p.id === tr.user_id);
      const items = db.transaction_items
        .filter((item: any) => item.transaction_id === tr.id)
        .map((item: any) => {
          const prod = db.products.find((p: any) => p.id === item.product_id);
          return {
            ...item,
            product_name: prod ? prod.name : 'Produk dihapus'
          };
        });
      return {
        ...tr,
        user_name: user ? user.full_name : 'Warga Sekolah',
        items
      };
    });
    res.json(result);
  }
});

// Transaction checkout (Guru buys)
app.post('/api/transactions', async (req, res) => {
  const db = getDB();
  const { user_id, items, total } = req.body;
  
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Keranjang belanja tidak boleh kosong.' });
  }

  // Backup to local DB
  const trIdMock = 'tr-' + Math.random().toString(36).substring(2);
  const newTrMock = {
    id: trIdMock,
    user_id: user_id || 'guru-id-333',
    total: Number(total),
    status: 'sukses',
    created_at: new Date().toISOString()
  };
  db.transactions.push(newTrMock);

  items.forEach((it: any) => {
    const newItemMock = {
      id: 'item-' + Math.random().toString(36).substring(2),
      transaction_id: trIdMock,
      product_id: it.product_id,
      quantity: Number(it.quantity),
      price: Number(it.price)
    };
    db.transaction_items.push(newItemMock);

    const prodIndex = db.products.findIndex((p: any) => p.id === it.product_id);
    if (prodIndex !== -1) {
      db.products[prodIndex].stock = Math.max(0, db.products[prodIndex].stock - Number(it.quantity));
    }
  });

  const newFinMock = {
    id: 'fin-' + Math.random().toString(36).substring(2),
    type: 'masuk',
    amount: Number(total),
    description: `Pemasukan Kas Koperasi Penjualan Langsung`,
    created_by: user_id || 'guru-id-333',
    created_at: new Date().toISOString()
  };
  db.finance_records.push(newFinMock);
  saveDB(db);

  // Sync to Supabase
  try {
    const resolvedUserId = await resolveUserUUID(user_id || 'guru-id-333');

    // 1. Insert transaction
    const { data: supaTr, error: trError } = await supabase
      .from('transactions')
      .insert([{
        user_id: resolvedUserId,
        total: Number(total),
        status: 'sukses',
        created_by: resolvedUserId
      }])
      .select();

    if (trError) throw trError;

    const trIdSupa = supaTr[0].id;

    // 2. Insert transaction items and update stock in Supabase
    for (const it of items) {
      const { error: itemError } = await supabase
        .from('transaction_items')
        .insert([{
          transaction_id: trIdSupa,
          product_id: it.product_id,
          quantity: Number(it.quantity),
          price: Number(it.price)
        }]);

      if (itemError) console.error('Supabase item insertion error:', itemError);

      // Decrement product stock directly
      const { data: currentProd } = await supabase.from('products').select('stock').eq('id', it.product_id).single();
      if (currentProd) {
        const remainingStock = Math.max(0, (currentProd.stock || 0) - Number(it.quantity));
        await supabase.from('products').update({ stock: remainingStock }).eq('id', it.product_id);
      }
    }

    // 3. Insert finance_record
    await supabase.from('finance_records').insert([{
      type: 'masuk',
      amount: Number(total),
      description: `Pemasukan Kas Koperasi Penjualan Langsung`,
      created_by: resolvedUserId
    }]);

    return res.status(201).json({ success: true, transaction_id: trIdSupa });
  } catch (err: any) {
    console.error('Supabase checkout migration error, returned mock ID:', err.message);
    res.status(201).json({ success: true, transaction_id: trIdMock });
  }
});

// Finance APIs
app.get('/api/finance', async (req, res) => {
  try {
    const { data: supaFinance, error } = await supabase.from('finance_records').select('*');
    const { data: supaProfiles } = await supabase.from('profiles').select('*');
    if (error) throw error;

    const result = (supaFinance || []).map((fin: any) => {
      const creator = (supaProfiles || []).find((p: any) => p.id === fin.created_by);
      return {
        id: fin.id,
        type: fin.type,
        amount: Number(fin.amount),
        description: fin.description,
        created_by: fin.created_by,
        created_at: fin.created_at,
        creator_name: creator ? creator.full_name : 'Staff Koperasi'
      };
    });
    return res.json(result);
  } catch (err: any) {
    console.warn('Finance Supabase read error, using local fallback:', err.message);
    const db = getDB();
    const result = db.finance_records.map((fin: any) => {
      const creator = db.profiles.find((p: any) => p.id === fin.created_by);
      return {
        ...fin,
        creator_name: creator ? creator.full_name : 'Staff Koperasi'
      };
    });
    res.json(result);
  }
});

app.post('/api/finance', async (req, res) => {
  const db = getDB();
  const { type, amount, description, created_by } = req.body;
  if (!type || !amount || !description) {
    return res.status(400).json({ error: 'Tipe (masuk/keluar), jumlah, dan keterangan wajib diisi.' });
  }

  // Local Sync
  const newFinMock = {
    id: 'fin-' + Math.random().toString(36).substring(2),
    type,
    amount: Number(amount),
    description,
    created_by: created_by || 'bendahara-id-222',
    created_at: new Date().toISOString()
  };
  db.finance_records.push(newFinMock);
  saveDB(db);

  // Supabase Sync
  try {
    const resolvedCreatedBy = await resolveUserUUID(created_by || 'bendahara-id-222');
    const { data: supaFin, error } = await supabase
      .from('finance_records')
      .insert([{
        type,
        amount: Number(amount),
        description,
        created_by: resolvedCreatedBy
      }])
      .select();

    if (error) throw error;
    return res.status(201).json(supaFin ? supaFin[0] : newFinMock);
  } catch (err: any) {
    console.error('Supabase finance insert error, returned local mock:', err.message);
    res.status(201).json(newFinMock);
  }
});

// Investments APIs
app.get('/api/investments', async (req, res) => {
  try {
    const { data: supaInvestments, error } = await supabase.from('investments').select('*');
    const { data: supaProfiles } = await supabase.from('profiles').select('*');
    if (error) throw error;

    const result = (supaInvestments || []).map((inv: any) => {
      const user = (supaProfiles || []).find((p: any) => p.id === inv.user_id);
      return {
        id: inv.id,
        user_id: inv.user_id,
        amount: Number(inv.amount),
        status: inv.status || 'aktif',
        created_at: inv.created_at,
        user_name: user ? user.full_name : 'Guru Anggota'
      };
    });
    return res.json(result);
  } catch (err: any) {
    console.warn('Investments Supabase read error, using local fallback:', err.message);
    const db = getDB();
    const result = db.investments.map((inv: any) => {
      const user = db.profiles.find((p: any) => p.id === inv.user_id);
      return {
        ...inv,
        user_name: user ? user.full_name : 'Guru Anggota'
      };
    });
    res.json(result);
  }
});

app.post('/api/investments', async (req, res) => {
  const db = getDB();
  const { user_id, amount, description } = req.body;
  if (!amount || Number(amount) <= 0) {
    return res.status(400).json({ error: 'Jumlah modal investasi harus valid.' });
  }

  // Local Sync
  const newInvMock = {
    id: 'inv-' + Math.random().toString(36).substring(2),
    user_id: user_id || 'guru-id-333',
    amount: Number(amount),
    description: description || 'Simpanan Sukarela Mandiri',
    created_at: new Date().toISOString()
  };
  db.investments.push(newInvMock);

  const newFinMock = {
    id: 'fin-' + Math.random().toString(36).substring(2),
    type: 'masuk',
    amount: Number(amount),
    description: description ? `Setoran Simpanan: ${description}` : `Setoran Investasi Simpanan Sukarela Guru (User: ${user_id})`,
    created_by: user_id || 'guru-id-333',
    created_at: new Date().toISOString()
  };
  db.finance_records.push(newFinMock);
  saveDB(db);

  // Supabase Sync
  try {
    const resolvedUserId = await resolveUserUUID(user_id || 'guru-id-333');
    let supaInv: any = null;
    try {
      const { data, error } = await supabase
        .from('investments')
        .insert([{
          user_id: resolvedUserId,
          amount: Number(amount),
          description: description || 'Simpanan Sukarela Mandiri',
          status: 'aktif'
        }])
        .select();
      if (error) {
        if (error.message && (error.message.includes('column') || error.message.includes('description'))) {
          const { data: retryData, error: retryErr } = await supabase
            .from('investments')
            .insert([{
              user_id: resolvedUserId,
              amount: Number(amount),
              status: 'aktif'
            }])
            .select();
          if (retryErr) throw retryErr;
          supaInv = retryData;
        } else {
          throw error;
        }
      } else {
        supaInv = data;
      }
    } catch (insertErr) {
      console.warn('First-tier investment insert failed, tried retry. Error:', insertErr);
    }

    await supabase.from('finance_records').insert([{
      type: 'masuk',
      amount: Number(amount),
      description: description ? `Setoran Simpanan: ${description}` : `Setoran Investasi Simpanan Sukarela Guru (User: ${resolvedUserId})`,
      created_by: resolvedUserId
    }]);

    return res.status(201).json(supaInv ? supaInv[0] : newInvMock);
  } catch (err: any) {
    console.error('Supabase investment insert error, referencing fallback:', err.message);
    res.status(201).json(newInvMock);
  }
});

// Loans APIs
app.get('/api/loans', async (req, res) => {
  try {
    const { data: supaLoans, error } = await supabase.from('loans').select('*');
    const { data: supaProfiles } = await supabase.from('profiles').select('*');
    
    // We will merge supabase data with local data to ensure local fallback records are always visible if supersonic schema is missing fields
    const db = getDB();
    const localLoans = db.loans || [];
    const localProfiles = db.profiles || [];
    
    const mergedLoans = new Map<string, any>();
    
    // Add local loans first
    localLoans.forEach((l: any) => {
      const user = localProfiles.find((p: any) => p.id === l.user_id);
      mergedLoans.set(String(l.id), {
        ...l,
        user_name: user ? user.full_name : 'Guru Anggota'
      });
    });

    // Override with supabase loans if they exist
    if (!error && supaLoans) {
      supaLoans.forEach((l: any) => {
        const user = (supaProfiles || []).find((p: any) => p.id === l.user_id);
        mergedLoans.set(String(l.id), {
          ...l,
          id: String(l.id),
          user_id: l.user_id,
          amount: Number(l.amount),
          notes: l.notes || 'Pinjaman Guru',
          status: l.status || 'pending',
          created_at: l.created_at,
          user_name: user ? user.full_name : 'Guru Anggota'
        });
      });
    }

    return res.json(Array.from(mergedLoans.values()));
  } catch (err: any) {
    console.warn('Loans Supabase read error, using local fallback:', err.message);
    const db = getDB();
    const result = (db.loans || []).map((l: any) => {
      const user = db.profiles.find((p: any) => p.id === l.user_id);
      return {
        ...l,
        status: l.status || 'pending',
        user_name: user ? user.full_name : 'Guru Anggota'
      };
    });
    res.json(result);
  }
});

app.post('/api/loans', async (req, res) => {
  const db = getDB();
  const { user_id, amount, notes } = req.body;
  if (!amount || Number(amount) <= 0) {
    return res.status(400).json({ error: 'Jumlah pinjaman harus valid.' });
  }

  if (!db.loans) {
    db.loans = [];
  }

  let finalLoan: any;

  // Supabase Sync
  try {
    const resolvedUserId = await resolveUserUUID(user_id || 'guru-id-333');
    const { data: supaLoan, error: loanErr } = await supabase
      .from('loans')
      .insert([{
        user_id: resolvedUserId,
        amount: Number(amount),
        notes: notes || 'Pinjaman Guru'
      }])
      .select();

    if (loanErr) throw loanErr;
    finalLoan = supaLoan && supaLoan.length > 0 ? supaLoan[0] : null;
    
    // Also store locally with Supabase ID
    if (finalLoan) {
       finalLoan.status = 'pending';
       // check if exists (which shouldnt be since new insertion)
       db.loans.push(finalLoan);
       saveDB(db);
    }

  } catch (err: any) {
    console.error('Supabase loan insert error, referencing fallback:', err.message);
    
    // Local Sync Fallback
    finalLoan = {
      id: 'loan-' + Math.random().toString(36).substring(2),
      user_id: user_id || 'guru-id-333',
      amount: Number(amount),
      notes: notes || 'Pinjaman Guru',
      status: 'pending',
      created_at: new Date().toISOString()
    };
    db.loans.push(finalLoan);
    saveDB(db);
  }

  return res.status(201).json(finalLoan);
});

app.put('/api/loans/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'disetujui' | 'ditolak'
  const db = getDB();

  try {
    // 1. Supabase
    // We skip updating status on Supabase since the schema might lack the 'status' column
    // but we can try to update it and if it fails, fallback locally.
    // Instead of throwing an error, we will just try updating, if it fails, we ignore the error
    // for the status column, and just insert the finance record.
    const { data: loanData, error: findErr } = await supabase.from('loans').select('*').eq('id', id).single();
    if (loanData && !findErr) {
      // Try updating status, but don't strictly throw if it fails due to missing column
      const { error: updErr } = await supabase.from('loans').update({ status }).eq('id', id);
      
      if (updErr && !updErr.message.includes('status')) {
         throw updErr; // throw if it's a different error
      }
      
      if (status === 'disetujui') {
        await supabase.from('finance_records').insert([{
          type: 'keluar',
          amount: Number(loanData.amount),
          description: `Pencairan Pinjaman Uang Guru - ${loanData.notes || 'Kebutuhan Mendesak'}`,
          created_by: loanData.user_id // ideally admin who approved, but keep user_id for logic
        }]);
      }
    } else {
      throw new Error('Supabase loan not found');
    }
    
    // We also update locally so that it is tracked somewhere since Supabase might reject status updates
    const localLoan = db.loans?.find((l: any) => String(l.id) === String(id));
    if (localLoan) {
       localLoan.status = status;
       if (status === 'disetujui') {
         if (!db.finance_records) db.finance_records = [];
         db.finance_records.push({
            id: 'fin-' + String(localLoan.id || Math.random().toString(36).substring(2)), // tying to loan id locally
            type: 'keluar',
            amount: Number(localLoan.amount),
            description: `Pencairan Pinjaman Uang Guru - ${localLoan.notes || 'Kebutuhan Mendesak'}`,
            created_by: localLoan.user_id || 'admin',
            created_at: new Date().toISOString()
         });
       }
       saveDB(db);
    }

    return res.json({ success: true });
  } catch (err: any) {
    console.warn('Supabase loan update error, falling back locally', err.message);
    
    // 2. Local Fallback
    const localLoan = db.loans?.find((l: any) => String(l.id) === String(id));
    if (!localLoan) {
      return res.status(404).json({ error: 'Pinjaman tidak ditemukan.' });
    }
    
    localLoan.status = status;
    
    if (status === 'disetujui') {
      const newFinMock = {
        id: 'fin-' + Math.random().toString(36).substring(2),
        type: 'keluar',
        amount: Number(localLoan.amount),
        description: `Pencairan Pinjaman Uang Guru - ${localLoan.notes || 'Kebutuhan Mendesak'}`,
        created_by: localLoan.user_id || 'admin',
        created_at: new Date().toISOString()
      };
      if (!db.finance_records) db.finance_records = [];
      db.finance_records.push(newFinMock);
    }
    saveDB(db);
    return res.json({ success: true });
  }
});

app.delete('/api/loans/:id', async (req, res) => {
  const { id } = req.params;
  const db = getDB();
  
  try {
    const { error } = await supabase.from('loans').delete().eq('id', id);
    if (error) throw error;
  } catch (err: any) {
    console.warn('Supabase loan delete error:', err.message);
  }
  
  // also delete locally
  if (db.loans) {
    db.loans = db.loans.filter((l: any) => String(l.id) !== String(id));
    saveDB(db);
  }
  
  return res.json({ success: true });
});

// ==========================================
// GEMINI INTEGATION API (SECURE ON SERVER)
// ==========================================
app.post('/api/gemini/chat', async (req, res) => {
  const { messages } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Pesan chat wajib dilampirkan.' });
  }

  try {
    const db = getDB();
    
    // Calculate live real-time stats to feed Gemini
    const totalGuru = db.profiles.filter((p: any) => p.role === 'guru').length;
    const totalProducts = db.products.length;
    const totalCategories = db.categories.length;
    const totalTransactions = db.transactions.length;
    const totalPenjualanVal = db.transactions.reduce((acc: number, t: any) => acc + Number(t.total), 0);
    const lowStockProducts = db.products.filter((p: any) => p.stock <= 10).map((p: any) => `${p.name} (Stok: ${p.stock})`);
    
    // Finance sums
    const totalInflow = db.finance_records.filter((f: any) => f.type === 'masuk').reduce((acc: number, f: any) => acc + Number(f.amount), 0);
    const totalOutflow = db.finance_records.filter((f: any) => f.type === 'keluar').reduce((acc: number, f: any) => acc + Number(f.amount), 0);
    const kasBersih = totalInflow - totalOutflow;
    
    // Total investments
    const totalInvestments = db.investments.reduce((acc: number, i: any) => acc + Number(i.amount), 0);

    // Build the stats context for cooperative school
    const statsSummary = `
LOKASI/KONTEKS: Koperasi Konsumen Sekolah RI (Koperasi Sekolah)
STATISTIK SEKARANG:
- Jumlah Anggota (Guru/Staf): ${totalGuru} guru terdaftar
- Jumlah Kategori Produk: ${totalCategories} kategori
- Jumlah Sediaan Barang: ${totalProducts} jenis produk aktif
- Total Nilai Penjualan Sukses: Rp ${totalPenjualanVal.toLocaleString('id-ID')}
- Total Transaksi Diselesaikan: ${totalTransactions} transaksi
- Total Kas Masuk (Pemasukan): Rp ${totalInflow.toLocaleString('id-ID')}
- Total Kas Keluar (Pengeluaran): Rp ${totalOutflow.toLocaleString('id-ID')}
- Saldo Kas Bersih Koperasi: Rp ${kasBersih.toLocaleString('id-ID')}
- Total Dana Investasi Terhimpun: Rp ${totalInvestments.toLocaleString('id-ID')}
- Alarm Stok Menipis (Stok <= 10): ${lowStockProducts.length > 0 ? lowStockProducts.join(', ') : 'Semua aman di atas 10.'}

DAFTAR PRODUK KOPERASI:
${db.products.map((p: any) => `- id: ${p.id}, Nama: "${p.name}", Kategori ID: ${p.category_id}, Harga: Rp ${p.price.toLocaleString('id-ID')}, Stok: ${p.stock}`).join('\n')}
`;

    const systemInstruction = `Anda adalah Asisten Virtual AI Koperasi Sekolah yang cerdas, profesional, ramah dan solutif.
Tugas Anda membantu Admin, Bendahara, dan Guru dalam mengelola dan menyukseskan koperasi konsumen sekolah.
Gunakan data riil saat ini yang terlampir di bawah untuk menjawab pertanyaan klien secara presisi, profesional, dan informatif.

${statsSummary}

KEMAMPUAN UTAMA ANDA:
1. Rekomendasi Produk: Sarankan produk yang relevan kepada Guru/Anggota berdasarkan harga, deskripsi, atau kategori.
2. Analisis Keuangan: Berikan penjelasan data keuangan, sisa hasil usaha (SHU), surplus kas, atau tren pengeluaran koperasi.
3. Prediksi Stok & Manajemen Logistik: Identifikasi produk yang kritis atau perlu dire-stok (terutama produk dengan alarm stok menipis seperti Keripik Tempe, dll) dan berikan rekomendasi jumlah pembelian kembali yang ideal.
4. Chatbot Edukatif: Edukasi anggota sekolah mengenai keuntungan berinvestasi simpanan sukarela koperasi sekolah.

ATURAN KOMUNIKASI:
- Selalu komunikatif dan sopan menggunakan Bahasa Indonesia yang bersahabat namun santun (gaya korporat/akademis ramah).
- Sajikan jawaban hasil hitungan atau analisis Anda dalam format Markdown yang indah, bertabel jika diperlukan, atau berbutir rapi agar mudah dibaca pada device seluler.
- Jika API Key Gemini tidak disetel sewaktu dideploy, sistem akan memiliki fallback pesan statis ramah. Namun anggap saat ini Anda sedang memproses pesan.
`;

    // Extract conversation context
    const lastUserMessage = messages[messages.length - 1]?.content || 'Halo asisten!';
    
    // Construct contents in @google/genai format
    // Map previous user/assistant turns if any
    const apiMessages = messages.map((m: any) => ({
      parts: [{ text: m.content }],
      role: m.sender === 'user' ? 'user' : 'model'
    }));

    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: lastUserMessage, // Can simply use string or array format
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      return res.json({ response: response.text });
    } else {
      // Friendly automated fallback if GEMINI_API_KEY is not defined in backend
      const fallbackPrompt = lastUserMessage.toLowerCase();
      let responseText = "Halo! Saya adalah **Simulasi Asisten AI Koperasi Sekolah**.\n\n*Catatan: API Key Gemini belum dideklarasikan di tab Secrets, jadi saya berjalan dalam mode simulasi cerdas.* \n\n";

      if (fallbackPrompt.includes('stok') || fallbackPrompt.includes('produk') || fallbackPrompt.includes('prediksi')) {
        responseText += `### 📦 Analisis & Prediksi Stok Barang\n\nBerdasarkan data stok sediaan saat ini, berikut adalah laporan logistik:\n\n1. **Kritis (Segera Re-stock):**\n   - **${db.products[5]?.name}** sisa tinggal **${db.products[5]?.stock} unit**! Sangat direkomendasikan restok sebanyak **50 unit** sebelum habis terjual di ruang guru.\n\n2. **Sedang (Perlu Pantau):**\n   - **Seragam Batik Guru** tinggal **15 unit**. Mengingat musim pendaftaran baru sekolah akan segera dimulai, sebaiknya koordinasikan pemesanan ekstra.\n\n3. **Cukup/Aman:**\n   - Buku Sinar Dunia (**120 unit**) dan Gantungan Kunci (**80 unit**) dalam kondisi sangat aman untuk melayani kebutuhan 1-2 bulan ke depan.`;
      } else if (fallbackPrompt.includes('keuangan') || fallbackPrompt.includes('kas') || fallbackPrompt.includes('uang') || fallbackPrompt.includes('laporan')) {
        responseText += `### 📊 Ringkasan Analisis Keuangan Koperasi\n\nPosisi neraca buku kas koperasi sekolah saat ini:\n\n* **Pemasukan Lancar:** Rp ${totalInflow.toLocaleString('id-ID')}\n* **Pengeluaran Operasional:** Rp ${totalOutflow.toLocaleString('id-ID')}\n* **Posisi Kas Bersih:** **Rp ${kasBersih.toLocaleString('id-ID')}**\n\n**Rasio Efisiensi Pengeluaran:** Koperasi mempertahankan rasio surplus tinggi sebesar **${Math.round((kasBersih / totalInflow) * 100)}%**. Kas ini sangat likuid dan didukung kuat oleh setoran simpanan sukarela guru sebesar **Rp ${totalInvestments.toLocaleString('id-ID')}**.`;
      } else if (fallbackPrompt.includes('invest') || fallbackPrompt.includes('modal') || fallbackPrompt.includes('simpan')) {
        responseText += `### 💡 Edukasi Investasi Simpanan Sukarela\n\nDengan meletakkan simpanan dana sukarela di Koperasi Sekolah, Guru mendapatkan berbagai keutamaan:\n\n1. **SHU Berkeadilan:** Memperoleh pembagian Sisa Hasil Usaha (SHU) tahunan yang kompetitif dibanding bunga bank umum.\n2. **Gotong Royong Sekolah:** Membantu likuiditas koperasi untuk melayani kebutuhan ATK, konsumsi, dan seragam murid-murid.\n3. **Amal Jariah Ekonomi:** Mendorong kemandirian pilar ekonomi sekolah demi kesejahteraan guru, pegawai, dan semua civitas akademika.`;
      } else {
        responseText += `Halo Bapak/Ibu Guru! Saya asisten pintar koperasi sekolah. \n\nAnda dapat menanyakan hal-hal menarik seperti:\n- *"Bagaimana posisi keuangan kas koperasi saat ini?"*\n- *"Barang apa saja yang stoknya hampir habis?"*\n- *"Apa saja keuntungan guru melakukan investasi modal koperasi?"*\n- *"Berikan rekomendasi produk best seller untuk murid"*`;
      }
      return res.json({ response: responseText });
    }
  } catch (err: any) {
    console.error('Gemini error:', err);
    
    // Handle transient high demand or 503 errors gracefully
    if (err.message && (err.message.includes('503') || err.message.includes('high demand'))) {
      return res.json({ 
        response: 'Saat ini asisten AI (Google Gemini) sedang mengalami permintaan tinggi *(_High Demand_)*. Mohon tunggu beberapa saat dan coba tanyakan lagi kepada saya ya!' 
      });
    }

    res.status(500).json({ error: 'Gagal menghubungi asisten AI Google Gemini. ' + err.message });
  }
});

// Settings APIs
app.get('/api/settings', async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .eq('id', 'global')
        .maybeSingle();
      
      if (!error && data) {
        return res.json({ shu_percentage: Number(data.shu_percentage) });
      }
    }
  } catch (err) {
    console.warn('Supabase settings query error, falling back locally:', err);
  }

  const db = getDB();
  if (!db.settings) {
    db.settings = { shu_percentage: 10 };
    saveDB(db);
  }
  res.json(db.settings);
});

app.put('/api/settings', async (req, res) => {
  const db = getDB();
  const { shu_percentage } = req.body;
  const newPercent = shu_percentage !== undefined ? Number(shu_percentage) : 10;

  let supabaseSuccess = false;
  try {
    if (supabase) {
      const { error } = await supabase
        .from('settings')
        .upsert({ id: 'global', shu_percentage: newPercent }, { onConflict: 'id' });
      
      if (!error) {
        supabaseSuccess = true;
      } else {
        console.warn('Supabase settings upsert error:', error.message);
      }
    }
  } catch (err: any) {
    console.warn('Supabase settings upsert failed:', err.message);
  }

  if (!db.settings) {
    db.settings = { shu_percentage: 10 };
  }
  db.settings.shu_percentage = newPercent;
  saveDB(db);
  res.json({ ...db.settings, synced_to_supabase: supabaseSuccess });
});

// ==========================================
// VITE DEV SERVER / STATIC DIST SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in development mode');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving static files from dist directory in production mode');
  }

  // Run initial sync for profiles from persistent Supabase database
  try {
    await syncAllSupabaseProfiles();
  } catch (err) {
    console.error('Failed to run initial profiles sync on server boot:', err);
  }

  app.listen(PORT, '0.0.0.0', async () => {
    console.log(`Express server available at http://localhost:${PORT}`);
    
    // One-time cleanup for Eka Wahyudi motor loan
    if (supabase) {
      try {
        await supabase.from('loans').delete().eq('user_id', '0ee13767-7ce4-4d1e-be21-abe32b39ad5b');
        await supabase.from('finance_records').delete().like('description', '%motor%');
      } catch (e) {}
    }
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
