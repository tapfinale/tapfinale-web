import { createClient } from "@supabase/supabase-js";

// URL: önce sunucu tarafı, yoksa public URL
const url =
  process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

// Service key: .env.local'de SERVICE_ROLE_KEY var.
// Eski projede SUPABASE_SERVICE_ROLE_KEY kullanıldıysa onu da yedekliyoruz.
const service =
  process.env.SERVICE_ROLE_KEY ??
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  "";

// Küçük debug logu (sadece geliştirmede görelim)
console.log("[supabaseServer] url?", !!url, "service?", !!service);

if (!url) throw new Error("supabaseUrl is required");
if (!service) throw new Error("service key is required");

// 🔹 FONKSİYON: Kullanım -> const supabase = supabaseServer();
export const supabaseServer = () =>
  createClient(url, service, {
    auth: { persistSession: false },
  });
