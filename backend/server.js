require('dotenv').config();
const dns = require('dns');
if (process.env.DNS_SERVERS) {
  const servers = process.env.DNS_SERVERS.split(',').map((value) => value.trim()).filter(Boolean);
  if (servers.length) dns.setServers(servers);
}
const app = require('./app');
const mongoose = require('mongoose');

const port = Number(process.env.PORT) || 5000;
const required = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env.`);
  process.exit(1);
}
if (process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET) {
  console.error('Access and refresh JWT secrets must be different.');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log(`BookSwap API listening on http://localhost:${port}`)))
  .catch((error) => { console.error('MongoDB connection failed:', error.message); process.exit(1); });

process.on('SIGINT', async () => { await mongoose.disconnect(); process.exit(0); });
process.on('SIGTERM', async () => { await mongoose.disconnect(); process.exit(0); });
