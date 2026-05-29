const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-this-password';
const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB = process.env.MONGODB_DB || 'gwh_petition';
const MONGODB_COLLECTION = process.env.MONGODB_COLLECTION || 'signatures';
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'signatures.json');
const MAX_BODY_BYTES = 1_500_000;
const CONSENT_VERSION = 'gdpr-consent-v1-2026-05-29';

let writeQueue = Promise.resolve();
let mongoClientPromise;

if (ADMIN_PASSWORD === 'change-this-password') {
  console.warn('WARNING: Set ADMIN_PASSWORD before going live.');
}

if (!MONGODB_URI) {
  console.warn('MONGODB_URI is not set. Using local JSON file storage.');
}

const server = http.createServer(async (req, res) => {
  try {
    setCommonHeaders(res);

    if (req.url === '/' && req.method === 'GET') {
      return serveFile(res, path.join(ROOT, 'signature.html'), 'text/html; charset=utf-8');
    }

    if (req.url === '/signature.html' && req.method === 'GET') {
      return serveFile(res, path.join(ROOT, 'signature.html'), 'text/html; charset=utf-8');
    }

    if (req.url === '/api/signatures/count' && req.method === 'GET') {
      const count = await countSignatures();
      return sendJson(res, 200, { count });
    }

    if (req.url === '/api/signatures/admin' && req.method === 'GET') {
      if (!isAdmin(req)) return sendJson(res, 401, { error: 'Unauthorized' });
      const signatures = await readSignatures();
      return sendJson(res, 200, { signatures });
    }

    if (req.url === '/api/signatures' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const record = validateSignature(body);
      const count = await addSignature(record);
      return sendJson(res, 201, { ok: true, count });
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    const message = status === 500 ? 'Server error' : err.message;
    sendJson(res, status, { error: message });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Petition app running at http://localhost:${PORT}`);
});

function setCommonHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

async function serveFile(res, filePath, contentType) {
  const file = await fs.readFile(filePath);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store'
  });
  res.end(file);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  let raw = '';
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const err = new Error('Request is too large');
      err.statusCode = 413;
      throw err;
    }
    raw += chunk;
  }

  try {
    return JSON.parse(raw || '{}');
  } catch (e) {
    const err = new Error('Invalid JSON');
    err.statusCode = 400;
    throw err;
  }
}

function validateSignature(body) {
  const name = cleanText(body.name, 120);
  const apt = cleanText(body.apt, 80);
  const date = cleanText(body.date, 20);
  const sigData = typeof body.sigData === 'string' ? body.sigData : '';
  const consentAccepted = body.consent === true;
  const clientConsentVersion = cleanText(body.consentVersion, 80);

  if (!name || !apt || !date || !sigData || !consentAccepted) {
    const err = new Error('Bitte alle Pflichtfelder ausfullen, unterschreiben und die Datenschutzhinweise bestaetigen.');
    err.statusCode = 400;
    throw err;
  }

  if (!/^\d{1,3}$/.test(apt)) {
    const err = new Error('Bitte geben Sie nur die Wohnungsnummer ein, maximal 3 Ziffern.');
    err.statusCode = 400;
    throw err;
  }

  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(sigData)) {
    const err = new Error('Ungultige Unterschrift.');
    err.statusCode = 400;
    throw err;
  }

  if (sigData.length > MAX_BODY_BYTES) {
    const err = new Error('Unterschrift ist zu gross.');
    err.statusCode = 413;
    throw err;
  }

  const submittedAt = new Date().toISOString();

  return {
    id: createId(),
    name,
    apt,
    date,
    sigData,
    submittedAt,
    consent: {
      accepted: true,
      version: CONSENT_VERSION,
      clientVersion: clientConsentVersion || null,
      acceptedAt: submittedAt,
      method: 'web-checkbox'
    }
  };
}

function cleanText(value, maxLength) {
  return String(value || '').trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

function createId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return crypto.randomBytes(16).toString('hex');
}

function isAdmin(req) {
  return req.headers['x-admin-password'] === ADMIN_PASSWORD;
}

async function readSignatures() {
  if (MONGODB_URI) {
    const collection = await getMongoCollection();
    return collection
      .find({}, { projection: { _id: 0 } })
      .sort({ submittedAt: 1 })
      .toArray();
  }

  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function countSignatures() {
  if (MONGODB_URI) {
    const collection = await getMongoCollection();
    return collection.countDocuments();
  }

  const signatures = await readSignatures();
  return signatures.length;
}

async function addSignature(record) {
  if (MONGODB_URI) {
    const collection = await getMongoCollection();
    await collection.insertOne(record);
    return collection.countDocuments();
  }

  const updated = await enqueueWrite(async signatures => {
    signatures.push(record);
    return signatures;
  });
  return updated.length;
}

async function getMongoCollection() {
  if (!mongoClientPromise) {
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(MONGODB_URI);
    mongoClientPromise = client.connect();
  }

  const client = await mongoClientPromise;
  return client.db(MONGODB_DB).collection(MONGODB_COLLECTION);
}

async function writeSignatures(signatures) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(signatures, null, 2), 'utf8');
  await fs.rename(tmpFile, DATA_FILE);
}

async function enqueueWrite(updateFn) {
  writeQueue = writeQueue.catch(() => []).then(async () => {
    const signatures = await readSignatures();
    const updated = await updateFn(signatures);
    await writeSignatures(updated);
    return updated;
  });

  return writeQueue;
}
