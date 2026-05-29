const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB = process.env.MONGODB_DB || 'gwh_petition';
const MONGODB_COLLECTION = process.env.MONGODB_COLLECTION || 'signatures';

let mongoClientPromise;

async function getSignatureCollection() {
  if (!MONGODB_URI) {
    const err = new Error('MONGODB_URI is not configured.');
    err.statusCode = 500;
    throw err;
  }

  if (!mongoClientPromise) {
    const client = new MongoClient(MONGODB_URI);
    mongoClientPromise = client.connect();
  }

  const client = await mongoClientPromise;
  return client.db(MONGODB_DB).collection(MONGODB_COLLECTION);
}

module.exports = {
  getSignatureCollection
};
