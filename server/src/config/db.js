import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDB() {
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
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
