import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { createApp } from './src/app.js';
import { connectDB } from './src/config/db.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const port = process.env.PORT || 5000;

connectDB().then(() => {
  createApp().listen(port, () => {
    console.log(`FlakeGuard API listening on http://localhost:${port}`);
  });
}).catch((error) => {
  console.error('Unable to start FlakeGuard:', error.message);
  process.exit(1);
});
