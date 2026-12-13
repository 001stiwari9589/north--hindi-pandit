import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './db.js';
import { upsertAdminUser } from './storage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

async function seedAdmin() {
  const username = (process.env.ADMIN_USERNAME || 'admin').trim();
  const plainPassword = process.argv[2] || process.env.ADMIN_SEED_PASSWORD;
  const preHashed = process.argv[2] ? '' : process.env.ADMIN_PASSWORD_HASH;

  await connectDB();

  let passwordHash = preHashed;
  if (!passwordHash) {
    if (!plainPassword) {
      console.error('Usage: node server/seedAdmin.js <YOUR_STRONG_PASSWORD>');
      console.error('Or set ADMIN_SEED_PASSWORD / ADMIN_PASSWORD_HASH in server/.env');
      process.exit(1);
    }
    passwordHash = await bcrypt.hash(plainPassword, 12);
  }

  await upsertAdminUser(username, passwordHash);
  console.log(`[Seed Success] Admin user "${username}" saved with bcrypt hash.`);
  if (!preHashed) {
    console.log('Add this to server/.env if deploying statelessly:');
    console.log(`ADMIN_USERNAME=${username}`);
    console.log(`ADMIN_PASSWORD_HASH=${passwordHash}`);
  }
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
