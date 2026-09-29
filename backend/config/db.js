import dns from 'dns'
import mongoose from 'mongoose'

// Ensure reliable SRV DNS resolution on Windows
try {
  dns.setServers(['8.8.8.8', '8.8.4.4'])
} catch (e) {
  console.warn('Could not set custom DNS servers, using system default.')
}

export const connectDB = async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('username:password')) {
    console.warn(`⚠️ [MongoDB] Placeholder URI detected in .env. Running server with fallback mode. Provide real MongoDB Atlas URI to persist data.`);
    return;
  }
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    console.warn(`⚠️ Running in offline/fallback mode so you can continue testing without crashing.`);
  }
}
