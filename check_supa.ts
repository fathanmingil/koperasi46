import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.VITE_SUPABASE_URL || "", process.env.VITE_SUPABASE_ANON_KEY || "");
async function run() {
  await supabase.from("loans").delete().neq('id', 'thisisafakeid_whichdeletes_all'); 
  await supabase.from("finance_records").delete().eq('type', 'keluar');
  console.log("Supabase loans and outgoing finance records deleted");
}
run();
