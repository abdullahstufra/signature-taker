const crypto = require('crypto');
const { getSignatureCollection } = require('./mongo');
const { MAX_BODY_BYTES } = require('./http');

const CONSENT_VERSION = 'gdpr-consent-v1-2026-05-29';

async function addSignature(body) {
  const record = validateSignature(body);
  const collection = await getSignatureCollection();
  await collection.insertOne(record);
  return collection.countDocuments();
}

async function countSignatures() {
  const collection = await getSignatureCollection();
  return collection.countDocuments();
}

async function listSignatures() {
  const collection = await getSignatureCollection();
  return collection
    .find({}, { projection: { _id: 0 } })
    .sort({ submittedAt: 1 })
    .toArray();
}

function validateSignature(body) {
  const name = cleanText(body && body.name, 120);
  const apt = cleanText(body && body.apt, 80);
  const date = cleanText(body && body.date, 20);
  const sigData = body && typeof body.sigData === 'string' ? body.sigData : '';
  const consentAccepted = body && body.consent === true;
  const clientConsentVersion = cleanText(body && body.consentVersion, 80);

  if (!name || !apt || !date || !sigData || !consentAccepted) {
    const err = new Error('Bitte alle Pflichtfelder ausfuellen, unterschreiben und die Datenschutzhinweise bestaetigen.');
    err.statusCode = 400;
    throw err;
  }

  if (!/^\d{1,3}$/.test(apt)) {
    const err = new Error('Bitte geben Sie nur die Wohnungsnummer ein, maximal 3 Ziffern.');
    err.statusCode = 400;
    throw err;
  }

  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(sigData)) {
    const err = new Error('Ungueltige Unterschrift.');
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

module.exports = {
  addSignature,
  countSignatures,
  listSignatures
};
