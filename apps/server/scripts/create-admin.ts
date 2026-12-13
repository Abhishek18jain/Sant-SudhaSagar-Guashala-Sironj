/**
 * Creates or updates an administrator account in the `admins` collection.
 * Reads ADMIN_USERNAME & ADMIN_PASSWORD from environment OR prompts interactively.
 * NEVER hardcodes credentials.
 */
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { passwordSchema } from '@jeevdaya/shared';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Admin, hashPassword } from '../src/models/Admin.js';

async function run() {
  let username = process.env.ADMIN_USERNAME?.trim() ?? '';
  let password = process.env.ADMIN_PASSWORD ?? '';
  let displayName = process.env.ADMIN_DISPLAY_NAME?.trim() || 'Gaushala Administrator';
  let email = process.env.ADMIN_EMAIL?.trim() || '';

  if (!username || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!username) username = (await rl.question('Admin username (e.g. admin): ')).trim();
      if (!displayName) displayName = (await rl.question('Display name: ')).trim() || 'Gaushala Administrator';
      if (!email) email = (await rl.question('Admin email (optional): ')).trim();
      if (!password) password = await rl.question('Admin password (min 12 chars, letters + numbers): ');
    } finally {
      rl.close();
    }
  }

  if (!username) {
    throw new Error('Username is required');
  }
  const pwdCheck = passwordSchema.safeParse(password);
  if (!pwdCheck.success) {
    throw new Error('Password must be at least 12 characters and include letters and numbers.');
  }

  await connectDatabase();
  const normalized = username.toLowerCase();
  const passwordHash = await hashPassword(password);

  const existing = await Admin.findOne({ username: normalized });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.displayName = displayName;
    if (email) existing.email = email.toLowerCase();
    existing.failedLoginAttempts = 0;
    existing.lockUntil = null;
    await existing.save();
    console.log(`Updated existing admin account: ${normalized}`);
  } else {
    await Admin.create({
      username: normalized,
      displayName,
      email: email.toLowerCase(),
      passwordHash,
    });
    console.log(`Created new admin account: ${normalized}`);
  }

  await disconnectDatabase();
}

run().catch((err) => {
  console.error('create-admin failed:', err.message ?? err);
  process.exit(1);
});
