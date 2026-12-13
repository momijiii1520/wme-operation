# WME Operation

PWA untuk stok, order dan tracking Warisan Maktok Empire.

- Hosting: GitHub Pages (fail statik sahaja).
- Data dan login: Supabase. Semua jadual dilindungi Row Level Security (lihat `supabase/schema.sql`).
- `config.js` hanya ada kunci awam (publishable). Kunci rahsia (secret / service_role) tidak boleh masuk repo ini.
- `vendor/supabase.js`: @supabase/supabase-js 2.45.4 (UMD).
