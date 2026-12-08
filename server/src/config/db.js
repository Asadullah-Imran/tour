import mongoose from 'mongoose';

let memoryServer = null;
let connectPromise = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    try {
      if (process.env.USE_MEMORY_DB === 'true') {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create();
        const uri = memoryServer.getUri();
        await mongoose.connect(uri);
        console.log('Connected to in-memory MongoDB');
        return;
      }

      const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tour-money';
      await mongoose.connect(uri);
      console.log('Connected to MongoDB');
    } catch (err) {
      connectPromise = null;
      throw err;
    }
  })();

  return connectPromise;
}

export async function disconnectDB() {
  connectPromise = null;
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
