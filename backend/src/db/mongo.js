const { MongoClient } = require('mongodb');

let client;
let db;

function deriveDbNameFromUri(uri) {
  if (typeof uri !== 'string') return null;

  // mongodb://.../dbname?... OR mongodb+srv://.../dbname?...
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)(?:\?|$)/i);
  if (!match) return null;

  const name = match[1]?.trim();
  if (!name) return null;
  if (name === 'admin') return null;
  return name;
}

async function connectMongo() {
  if (db) {
    return db;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Missing MONGODB_URI in backend .env');
  }

  const dbName =
    process.env.MONGODB_DB_NAME || deriveDbNameFromUri(uri) || 'fitmon';

  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);

  return db;
}

function getMongoDb() {
  if (!db) {
    throw new Error('MongoDB not connected. Call connectMongo() on startup.');
  }
  return db;
}

function getCollection(name) {
  return getMongoDb().collection(name);
}

module.exports = {
  connectMongo,
  getMongoDb,
  getCollection,
};

