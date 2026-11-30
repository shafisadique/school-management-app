
require('dotenv').config({ path: '.env.demo' });
const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
async function testConnection() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from .env.demo');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('Demo database connected successfully!');
    console.log('Database:', mongoose.connection.name);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Demo database connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
