const mongoose = require('mongoose');

let memoryServer = null;

function maskUri(uri) {
  return String(uri).replace(/:\/\/([^:@/]+):([^@/]+)@/, '://$1:***@');
}

async function connectDB() {
  const configuredUri = (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim();

  if (configuredUri) {
    try {
      const isAtlas = configuredUri.startsWith('mongodb+srv://');
      const conn = await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: isAtlas ? 10000 : 3000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return { mode: isAtlas ? 'atlas' : 'external', uri: maskUri(configuredUri) };
    } catch (err) {
      console.warn(
        `Could not reach MongoDB at ${maskUri(configuredUri)} (${err.message}). Starting embedded MongoDB fallback...`
      );
    }
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'shopease' },
  });
  const uri = memoryServer.getUri();
  const conn = await mongoose.connect(uri);
  console.log(`Embedded MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return { mode: 'memory', uri };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
