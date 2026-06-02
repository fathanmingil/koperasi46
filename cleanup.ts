import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

async function run() {
  // 1. Delete loan for User Eka Wahyudi on Supabase and Local
  console.log("Cleaning up Eka Wahyudi's loan...");
  const ekaId = '0ee13767-7ce4-4d1e-be21-abe32b39ad5b';
  
  await supabase.from('loans').delete().eq('user_id', ekaId);
  await supabase.from('finance_records').delete().eq('created_by', ekaId).like('description', '%benerin motor%');
  await supabase.from('finance_records').delete().like('description', '%eka wahyudi%');

  if (fs.existsSync(DB_FILE)) {
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    
    // Remove loan
    if (data.loans) {
      data.loans = data.loans.filter((l: any) => l.user_id !== ekaId);
    }
    
    // Remove finance record where description includes "benerin motor" and created by eka
    if (data.finance_records) {
      data.finance_records = data.finance_records.filter((f: any) => {
        return !(f.created_by === ekaId || (f.description && f.description.toLowerCase().includes('benerin motor')));
      });
    }
    
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    console.log("Local DB cleaned.");
  }
}

run().catch(console.error);
