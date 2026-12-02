// Uploads the seed photos (assets/images/*.jpg) to the public-media bucket under seed/.
// Run once after creating the Supabase project: `npm run db:seed:images`.
//
// Needs, in .env.local (gitignored, NEVER shipped in the app):
//   EXPO_PUBLIC_SUPABASE_URL=...
//   SUPABASE_SERVICE_ROLE_KEY=...   ← secret key, from the dashboard. Keep it on this PC only.
import { createClient } from '@supabase/supabase-js';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// The URL lives in .env (public), the secret key in .env.local (private).
for (const f of ['.env', '.env.local']) {
  try {
    process.loadEnvFile(join(import.meta.dirname, '..', f));
  } catch {
    // A missing file is fine; we check for the values below.
  }
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error('Missing EXPO_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const dir = join(import.meta.dirname, '..', 'assets', 'images');

for (const file of readdirSync(dir).filter((f) => f.endsWith('.jpg'))) {
  const { error } = await admin.storage
    .from('public-media')
    .upload(`seed/${file}`, readFileSync(join(dir, file)), {
      contentType: 'image/jpeg',
      upsert: true,
    });
  console.log(error ? `✖ ${file}: ${error.message}` : `✔ ${file}`);
}
