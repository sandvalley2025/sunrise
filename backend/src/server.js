import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp, listen } from './app.js';
import { ensureAdmin } from './seed/index.js';
import { revalidateSite } from './lib/revalidate.js';

try {
  await connectDb();
  await ensureAdmin();
  listen(createApp(), env.port, () => {
    console.log(`API listening on port ${env.port}`);
    revalidateSite(); // the site may have cached an older or empty database
  });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
