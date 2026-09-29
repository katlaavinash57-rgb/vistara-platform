import dns from 'dns'
import mongoose from 'mongoose'

// Ensure reliable SRV DNS resolution on Windows
try {
  dns.setServers(['8.8.8.8', '8.8.4.4'])
} catch (e) {
  console.warn('Could not set custom DNS servers, using system default.')
}

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb+srv://AVIN1826:vistara2026@cluster0.jcnoy1f.mongodb.net/vistara_db?retryWrites=true&w=majority';
  if (!uri || uri.includes('username:password')) {
    console.warn(`⚠️ [MongoDB] Placeholder URI detected in .env. Running server with fallback mode. Provide real MongoDB Atlas URI to persist data.`);
    return;
  }
  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    console.warn(`⚠️ Running in offline/fallback mode so you can continue testing without crashing.`);
  }
}
